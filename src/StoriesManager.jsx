
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function StoriesManager() {
    const [stories, setStories] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [editingId, setEditingId] = useState(null)

    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [category, setCategory] = useState('')
    const [imageUrl, setImageUrl] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [excerpt, setExcerpt] = useState('')
    const [content, setContent] = useState('')
    const [published, setPublished] = useState(false)

    async function loadStories() {
        const { data, error } = await supabase
            .from('stories')
            .select('*')
            .order('id', { ascending: false })

        if (error) {
            setMessage('Hikâyeler yüklenemedi: ' + error.message)
        } else {
            setStories(data || [])
        }

        setLoading(false)
    }

    useEffect(() => {
        let active = true

        async function fetchStories() {
            const { data, error } = await supabase
                .from('stories')
                .select('*')
                .order('id', { ascending: false })

            if (!active) return

            if (error) {
                setMessage('Hikâyeler yüklenemedi: ' + error.message)
            } else {
                setStories(data || [])
            }

            setLoading(false)
        }

        fetchStories()

        return () => {
            active = false
        }
    }, [])

    function resetForm() {
        setEditingId(null)
        setTitle('')
        setSlug('')
        setCategory('')
        setImageUrl('')
        setImageFile(null)
        setExcerpt('')
        setContent('')
        setPublished(false)
    }

    function handleEdit(story) {
        setEditingId(story.id)
        setTitle(story.title || '')
        setSlug(story.slug || '')
        setCategory(story.category || '')
        setImageUrl(story.image_url || '')
        setImageFile(null)
        setExcerpt(story.excerpt || '')
        setContent(story.content || '')
        setPublished(story.published || false)
        setMessage('Hikâye düzenleme modunda.')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    async function handleSaveStory(e) {
        e.preventDefault()
        setSaving(true)
        setMessage('')
        let uploadedImageUrl = imageUrl

        if (imageFile) {
            const fileExt = imageFile.name.split('.').pop()
            const fileName = `${Date.now()}.${fileExt}`
            const filePath = `stories/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('site-images')
                .upload(filePath, imageFile)

            if (uploadError) {
                setMessage('Fotoğraf yüklenemedi: ' + uploadError.message)
                setSaving(false)
                return
            }

            const { data: publicUrlData } = supabase.storage
                .from('site-images')
                .getPublicUrl(filePath)

            uploadedImageUrl = publicUrlData.publicUrl
        }

        const storyData = {
            title,
            slug,
            category,
            image_url: uploadedImageUrl,
            excerpt,
            content,
            published
        }

        let error

        if (editingId !== null) {
            const result = await supabase
                .from('stories')
                .update(storyData)
                .eq('id', editingId)

            error = result.error
        } else {
            const result = await supabase
                .from('stories')
                .insert([storyData])

            error = result.error
        }

        if (error) {
            setMessage('İşlem başarısız: ' + error.message)
        } else {
            setMessage(
                editingId !== null
                    ? 'Hikâye başarıyla güncellendi! ♡'
                    : 'Yeni hikâye başarıyla eklendi! ♡'
            )

            resetForm()
            await loadStories()
        }

        setSaving(false)
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            'Bu hikâyeyi silmek istediğine emin misin?'
        )

        if (!confirmed) return

        const { error } = await supabase
            .from('stories')
            .delete()
            .eq('id', id)

        if (error) {
            setMessage('Silinemedi: ' + error.message)
        } else {
            setMessage('Hikâye başarıyla silindi.')
            if (editingId === id) resetForm()
            await loadStories()
        }
    }

    async function togglePublished(story) {
        const { error } = await supabase
            .from('stories')
            .update({ published: !story.published })
            .eq('id', story.id)

        if (error) {
            setMessage('Durum değiştirilemedi: ' + error.message)
        } else {
            setMessage('Yayın durumu güncellendi.')
            await loadStories()
        }
    }

    return (
        <main className="stories-manager">
            <header>
                <h1>Stories Management ♡</h1>
                <p>Hilal'in hikâyelerini burada yönetebilirsin.</p>
            </header>

            <section className="story-form-card">
                <h2>
                    {editingId !== null
                        ? 'Hikâyeyi Düzenle'
                        : 'Yeni Hikâye Ekle'}
                </h2>

                <form onSubmit={handleSaveStory}>
                    <label>Hikâye Başlığı</label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn: A Beautiful Day"
                        required
                    />

                    <label>URL Adı (Slug)</label>
                    <input
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="beautiful-day"
                        required
                    />

                    <label>Kategori</label>
                    <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Lifestyle, Travel..."
                    />


                    <label>Hikâye Kapak Fotoğrafı</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />

                    {imageFile && (
                        <p>Seçilen fotoğraf: {imageFile.name}</p>
                    )}

                    {!imageFile && imageUrl && (
                        <p>Mevcut kapak fotoğrafı korunacak.</p>
                    )}


                    <label>Kısa Açıklama</label>
                    <textarea
                        value={excerpt}
                        onChange={(e) => setExcerpt(e.target.value)}
                        placeholder="Hikâyenin kısa açıklaması..."
                    />

                    <label>Hikâye İçeriği</label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Hikâyenin tamamı..."
                        rows="7"
                    />

                    <label className="story-publish-option">
                        <input
                            type="checkbox"
                            checked={published}
                            onChange={(e) => setPublished(e.target.checked)}
                        />
                        Hemen yayınla
                    </label>

                    <button type="submit" disabled={saving}>
                        {saving
                            ? 'Kaydediliyor...'
                            : editingId !== null
                                ? 'Değişiklikleri Kaydet'
                                : 'Hikâyeyi Kaydet'}
                    </button>

                    {editingId !== null && (
                        <button
                            type="button"
                            onClick={resetForm}
                        >
                            Düzenlemeyi İptal Et
                        </button>
                    )}
                </form>

                {message && <p>{message}</p>}
            </section>

            <section className="stories-list">
                <h2>Mevcut Hikâyeler</h2>

                {loading ? (
                    <p>Yükleniyor...</p>
                ) : stories.length === 0 ? (
                    <p>Henüz hikâye eklenmemiş.</p>
                ) : (

                            stories.map((story) => (
                                <article
                                    className="story-admin-item"
                                    key={story.id}
                                >
                                    {story.image_url && (
                                        <img
                                            src={story.image_url}
                                            alt={story.title}
                                            style={{
                                                width: '100px',
                                                height: '80px',
                                                objectFit: 'cover',
                                                borderRadius: '10px'
                                            }}
                                        />
                                    )}

                                    <div>
                                        <h3>{story.title}</h3>
                                        <p>{story.category}</p>
                                        <span>
                                            {story.published ? 'Yayında' : 'Taslak'}
                                        </span>
                                    </div>

                                    <div>
                                        <button onClick={() => handleEdit(story)}>
                                            Düzenle
                                        </button>

                                        <button onClick={() => togglePublished(story)}>
                                            {story.published ? 'Yayından Kaldır' : 'Yayınla'}
                                        </button>

                                        <button onClick={() => handleDelete(story.id)}>
                                            Sil
                                        </button>
                                    </div>
                                </article>
                            ))

                )}
            </section>
        </main>
    )
}

export default StoriesManager
