
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function MyWorldManager() {
    const [profile, setProfile] = useState(null)
    const [title, setTitle] = useState('')
    const [subtitle, setSubtitle] = useState('')
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState('')
    const [instagramUrl, setInstagramUrl] = useState('')
    const [published, setPublished] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')

    useEffect(() => {
        let active = true

        async function fetchProfile() {
            const { data, error } = await supabase
                .from('my_world')
                .select('*')
                .order('id', { ascending: true })
                .limit(1)

            if (!active) return

            if (error) {
                setMessage('İçerik yüklenemedi: ' + error.message)
            } else if (data && data.length > 0) {
                const item = data[0]
                setProfile(item)
                setTitle(item.title || '')
                setSubtitle(item.subtitle || '')
                setDescription(item.description || '')
                setImageUrl(item.image_url || '')
                setInstagramUrl(item.instagram_url || '')
                setPublished(item.published || false)
            }

            setLoading(false)
        }

        fetchProfile()

        return () => {
            active = false
        }
    }, [])

    async function handleSave(e) {
        e.preventDefault()
        setSaving(true)
        setMessage('')

        const profileData = {
            title,
            subtitle,
            description,
            image_url: imageUrl,
            instagram_url: instagramUrl,
            published
        }

        let error

        if (profile) {
            const result = await supabase
                .from('my_world')
                .update(profileData)
                .eq('id', profile.id)

            error = result.error
        } else {
            const result = await supabase
                .from('my_world')
                .insert([profileData])
                .select()
                .single()

            error = result.error

            if (!error) {
                setProfile(result.data)
            }
        }

        if (error) {
            setMessage('Kaydedilemedi: ' + error.message)
        } else {
            setMessage('My World sayfası başarıyla kaydedildi! ♡')
        }

        setSaving(false)
    }

    return (
        <main className="stories-manager">
            <header>
                <h1>My World Management ♡</h1>
                <p>Hilal'in kişisel sayfasını burada düzenleyebilirsin.</p>
            </header>

            <section className="story-form-card">
                {loading ? (
                    <p>İçerik yükleniyor...</p>
                ) : (
                    <>
                        <h2>Sayfa İçeriği</h2>

                        <form onSubmit={handleSave}>
                            <label>Ana Başlık</label>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Örn: My Little World"
                                required
                            />

                            <label>Alt Başlık</label>
                            <input
                                value={subtitle}
                                onChange={(e) => setSubtitle(e.target.value)}
                                placeholder="Örn: A little glimpse into my life"
                            />

                            <label>Tanıtım Yazısı</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Kendini burada anlat..."
                                rows="8"
                            />

                            <label>Profil Fotoğrafı URL</label>
                            <input
                                type="url"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="https://..."
                            />

                            <label>Instagram Bağlantısı</label>
                            <input
                                type="url"
                                value={instagramUrl}
                                onChange={(e) => setInstagramUrl(e.target.value)}
                                placeholder="https://instagram.com/..."
                            />

                            {imageUrl && (
                                <div>
                                    <p>Fotoğraf önizlemesi</p>
                                    <img
                                        src={imageUrl}
                                        alt="Profil önizlemesi"
                                        style={{
                                            width: '180px',
                                            height: '180px',
                                            objectFit: 'cover',
                                            borderRadius: '15px'
                                        }}
                                    />
                                </div>
                            )}

                            <label className="story-publish-option">
                                <input
                                    type="checkbox"
                                    checked={published}
                                    onChange={(e) => setPublished(e.target.checked)}
                                />
                                Sayfayı yayınla
                            </label>

                            <button type="submit" disabled={saving}>
                                {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                            </button>
                        </form>
                    </>
                )}

                {message && <p>{message}</p>}
            </section>
        </main>
    )
}

export default MyWorldManager
