
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function GalleryManager() {
    const [photos, setPhotos] = useState([])
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState('')
    const [file, setFile] = useState(null)
    const [previewUrl, setPreviewUrl] = useState('')
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(true)

    async function loadPhotos() {
        const { data, error } = await supabase
            .from('gallery')
            .select('*')
            .order('display_order', { ascending: true })

        if (error) {
            setMessage('Fotoğraflar yüklenemedi: ' + error.message)
        } else {
            setPhotos(data || [])
        }

        setLoading(false)
    }

    useEffect(() => {
        let active = true

        async function fetchPhotos() {
            const { data, error } = await supabase
                .from('gallery')
                .select('*')
                .order('display_order', { ascending: true })

            if (!active) return

            if (error) {
                setMessage('Fotoğraflar yüklenemedi: ' + error.message)
            } else {
                setPhotos(data || [])
            }

            setLoading(false)
        }

        fetchPhotos()

        return () => {
            active = false
        }
    }, [])

    async function handleUpload(e) {
        e.preventDefault()

        if (!file) {
            setMessage('Lütfen bir fotoğraf seç.')
            return
        }

        setSaving(true)
        setMessage('')

        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
        const filePath = `${Date.now()}-${safeName}`

        const { error: uploadError } = await supabase.storage
            .from('site-images')
            .upload(filePath, file)

        if (uploadError) {
            setMessage('Fotoğraf yüklenemedi: ' + uploadError.message)
            setSaving(false)
            return
        }

        const { data: urlData } = supabase.storage
            .from('site-images')
            .getPublicUrl(filePath)

        const { error: insertError } = await supabase
            .from('gallery')
            .insert([{
                title,
                description,
                category,
                image_url: urlData.publicUrl,
                published: false,
                display_order: 0
            }])

        if (insertError) {
            await supabase.storage
                .from('site-images')
                .remove([filePath])

            setMessage('Fotoğraf kaydı oluşturulamadı: ' + insertError.message)
        } else {
            setMessage('Fotoğraf başarıyla yüklendi! ♡')
            setTitle('')
            setDescription('')
            setCategory('')
            setFile(null)
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
            setPreviewUrl('')
            e.target.reset()
            await loadPhotos()
        }

        setSaving(false)
    }

    async function handleDelete(photo) {
        const confirmed = window.confirm(
            'Bu fotoğrafı silmek istediğine emin misin?'
        )

        if (!confirmed) return

        const { error } = await supabase
            .from('gallery')
            .delete()
            .eq('id', photo.id)

        if (error) {
            setMessage('Fotoğraf silinemedi: ' + error.message)
            return
        }

        if (photo.image_url) {
            const marker = '/storage/v1/object/public/site-images/'
            const filePath = photo.image_url.split(marker)[1]

            if (filePath) {
                const { error: storageError } = await supabase.storage
                    .from('site-images')
                    .remove([decodeURIComponent(filePath)])

                if (storageError) {
                    setMessage('Kayıt silindi ancak dosya silinemedi: ' + storageError.message)
                    await loadPhotos()
                    return
                }
            }
        }

        setMessage('Fotoğraf silindi.')
        await loadPhotos()
    }

    async function togglePublished(photo) {
        const { error } = await supabase
            .from('gallery')
            .update({ published: !photo.published })
            .eq('id', photo.id)

        if (error) {
            setMessage('Yayın durumu değiştirilemedi: ' + error.message)
        } else {
            setMessage('Yayın durumu güncellendi.')
            await loadPhotos()
        }
    }

    return (
        <main className="stories-manager">
            <header>
                <h1>Gallery Management ♡</h1>
                <p>Hilal'in fotoğraf koleksiyonunu burada yönetebilirsin.</p>
            </header>

            <section className="story-form-card">
                <h2>Yeni Fotoğraf Yükle</h2>

                <form onSubmit={handleUpload}>
                    <label>Fotoğraf Başlığı</label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn: Pink Cafe"
                    />

                    <label>Açıklama</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Fotoğraf hakkında..."
                    />

                    <label>Kategori</label>
                    <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Cafe, Travel, Memories..."
                    />

                    <label>Fotoğraf Dosyası</label>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                            const selectedFile = e.target.files?.[0] || null
                            setFile(selectedFile)

                            if (previewUrl) {
                                URL.revokeObjectURL(previewUrl)
                            }

                            setPreviewUrl(
                                selectedFile ? URL.createObjectURL(selectedFile) : ''
                            )
                        }}
                        required
                    />

                    {previewUrl && (
                        <div className="gallery-upload-preview">
                            <p>Fotoğraf Önizlemesi</p>
                            <img
                                src={previewUrl}
                                alt="Seçilen fotoğraf"
                                style={{
                                    width: '180px',
                                    height: '180px',
                                    objectFit: 'cover',
                                    borderRadius: '12px'
                                }}
                            />
                        </div>
                    )}

                    <button type="submit" disabled={saving}>
                        {saving ? 'Yükleniyor...' : 'Fotoğrafı Yükle'}
                    </button>
                </form>

                {message && <p>{message}</p>}
            </section>

            <section className="stories-list">
                <h2>Fotoğraf Koleksiyonu</h2>

                {loading ? (
                    <p>Yükleniyor...</p>
                ) : photos.length === 0 ? (
                    <p>Henüz fotoğraf eklenmemiş.</p>
                ) : (
                    <div className="gallery-admin-grid">
                        {photos.map((photo) => (
                            <article key={photo.id} className="gallery-admin-card">
                                <img src={photo.image_url} alt={photo.title || 'Hilal gallery'} />

                                <h3>{photo.title || 'Başlıksız'}</h3>
                                <p>{photo.category}</p>
                                <span>{photo.published ? 'Yayında' : 'Taslak'}</span>

                                <button onClick={() => togglePublished(photo)}>
                                    {photo.published ? 'Yayından Kaldır' : 'Yayınla'}
                                </button>

                                <button onClick={() => handleDelete(photo)}>
                                    Sil
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    )
}

export default GalleryManager
