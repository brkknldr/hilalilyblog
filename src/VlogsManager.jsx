
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function VlogsManager() {
    const [vlogs, setVlogs] = useState([])
    const [title, setTitle] = useState('')
    const [videoUrl, setVideoUrl] = useState('')
    const [thumbnailUrl, setThumbnailUrl] = useState('')
    const [description, setDescription] = useState('')
    const [published, setPublished] = useState(false)
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('')

    useEffect(() => {
        let active = true

        async function fetchVlogs() {
            const { data, error } = await supabase
                .from('vlogs')
                .select('*')
                .order('display_order', { ascending: true })

            if (!active) return

            if (error) {
                setMessage('Videolar yüklenemedi: ' + error.message)
            } else {
                setVlogs(data || [])
            }

            setLoading(false)
        }

        fetchVlogs()

        return () => {
            active = false
        }
    }, [])

    async function loadVlogs() {
        const { data, error } = await supabase
            .from('vlogs')
            .select('*')
            .order('display_order', { ascending: true })

        if (error) {
            setMessage('Videolar yüklenemedi: ' + error.message)
        } else {
            setVlogs(data || [])
        }

        setLoading(false)
    }

    async function handleAddVlog(e) {
        e.preventDefault()
        setSaving(true)
        setMessage('')

        const { error } = await supabase
            .from('vlogs')
            .insert([{
                title,
                video_url: videoUrl,
                thumbnail_url: thumbnailUrl,
                description,
                published,
                display_order: 0
            }])

        if (error) {
            setMessage('Video kaydedilemedi: ' + error.message)
        } else {
            setMessage('Video başarıyla eklendi! ♡')
            setTitle('')
            setVideoUrl('')
            setThumbnailUrl('')
            setDescription('')
            setPublished(false)
            e.target.reset()
            await loadVlogs()
        }

        setSaving(false)
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            'Bu videoyu silmek istediğine emin misin?'
        )

        if (!confirmed) return

        const { error } = await supabase
            .from('vlogs')
            .delete()
            .eq('id', id)

        if (error) {
            setMessage('Video silinemedi: ' + error.message)
        } else {
            setMessage('Video silindi.')
            await loadVlogs()
        }
    }

    async function togglePublished(vlog) {
        const { error } = await supabase
            .from('vlogs')
            .update({ published: !vlog.published })
            .eq('id', vlog.id)

        if (error) {
            setMessage('Yayın durumu değiştirilemedi: ' + error.message)
        } else {
            setMessage('Yayın durumu güncellendi.')
            await loadVlogs()
        }
    }

    return (
        <main className="stories-manager">
            <header>
                <h1>Vlogs Management ♡</h1>
                <p>Hilal'in YouTube videolarını burada yönetebilirsin.</p>
            </header>

            <section className="story-form-card">
                <h2>Yeni Video Ekle</h2>

                <form onSubmit={handleAddVlog}>
                    <label>Video Başlığı</label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn: My Daily Vlog"
                        required
                    />

                    <label>YouTube Video Bağlantısı</label>
                    <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        required
                    />

                    <label>Kapak Görseli URL (isteğe bağlı)</label>
                    <input
                        type="url"
                        value={thumbnailUrl}
                        onChange={(e) => setThumbnailUrl(e.target.value)}
                        placeholder="https://..."
                    />

                    <label>Açıklama</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Video hakkında..."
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
                        {saving ? 'Kaydediliyor...' : 'Videoyu Kaydet'}
                    </button>
                </form>

                {message && <p>{message}</p>}
            </section>

            <section className="stories-list">
                <h2>Video Koleksiyonu</h2>

                {loading ? (
                    <p>Yükleniyor...</p>
                ) : vlogs.length === 0 ? (
                    <p>Henüz video eklenmemiş.</p>
                ) : (
                    vlogs.map((vlog) => (
                        <article className="story-admin-item" key={vlog.id}>
                            <div>
                                <h3>{vlog.title}</h3>
                                <p>{vlog.description}</p>
                                <span>
                                    {vlog.published ? 'Yayında' : 'Taslak'}
                                </span>
                            </div>

                            <div>
                                <button onClick={() => togglePublished(vlog)}>
                                    {vlog.published ? 'Yayından Kaldır' : 'Yayınla'}
                                </button>

                                <button onClick={() => handleDelete(vlog.id)}>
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

export default VlogsManager
