import { useEffect } from 'react'
import { useState } from 'react'
import { Routes, Route, Link, useLocation, useParams } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Admin from './Admin'
import { useRef } from 'react'



function Home() {
    return (
        <main>
            <section className="hero" id="home">
                <div className="hero-content">
                    <span className="eyebrow reveal">WELCOME TO HILALILY</span>
                    <h1 className="reveal">A little world of Hilal.</h1>
                    <p className="reveal">
                        This story is a gift to me from the man I love.
                    </p>

                    <div className="hero-seo-description">
                            Welcome to Hilalily Blog, Hilal's personal little world.
                            Discover lifestyle stories, daily moments, personal memories,
                            photography and vlogs, all gathered in one place.
                    </div>
                    
                    <div className="hero-actions reveal">
                        <Link to="/discover" className="hero-button">
                            DISCOVER MY WORLD
                        </Link>
                        <Link to="/vlogs" className="hero-button">
                            WATCH MY VLOGS
                        </Link>
                    </div>
                    <span className="hero-note">A LITTLE SPACE, A LOT OF LOVE ♡</span>
                </div>
            </section>
        </main>
    )
}



const defaultProfile = {
    title: "Hello, I'm Hilal.",
    subtitle: 'GET TO KNOW ME',
    description: `This is my little world, a small corner where I share my thoughts, memories and all the things I love.

I love books, coffee, music, photography, and spending beautiful moments with my friends and loved ones. I also love finding little joys in everyday life and making ordinary moments feel special…

This is a place for little discoveries, random thoughts, the people I cherish, things I love and moments I don’t want to forget. ☁️`,
    image_url: '/images/about-hilal.jpeg',
    instagram_url: ''
}

function Discover() {
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)

    

    useEffect(() => {
        let active = true

        async function fetchProfile() {
            const { data, error } = await supabase
                .from('my_world')
                .select('*')
                .eq('published', true)
                .order('id', { ascending: true })
                .limit(1)

            if (!active) return

            if (error) {
                console.error('My World yüklenemedi:', error.message)
                setProfile(defaultProfile)
            } else {
                setProfile(data && data.length > 0 ? data[0] : defaultProfile)
            }

            setLoading(false)
        }

        fetchProfile()

        return () => {
            active = false
        }
    }, [])

    if (loading) {
        return <main><p>Loading...</p></main>
    }

    const paragraphs = (profile.description || '')
        .split('\n')
        .filter((paragraph) => paragraph.trim() !== '')

    return (
        <main>
            <section className="intro-section" id="about">
                <div className="about-photo">
                    <img
                        src={profile.image_url || '/images/about-hilal.jpeg'}
                        alt="Hilal"
                        className="about-image"
                    />
                </div>

                <div className="about-text">
                    <span className="eyebrow">
                        {profile.subtitle || 'GET TO KNOW ME'}
                    </span>

                    <h2>{profile.title || "Hello, I'm Hilal."}</h2>

                    {paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}

                    <span className="about-signature">
                        With love, Hilal ♡
                    </span>

                    {profile.instagram_url && (
                        <a
                            href={profile.instagram_url}
                            target="_blank"
                            rel="noreferrer"
                            className="social-button"
                        >
                            VISIT MY INSTAGRAM ↗
                        </a>
                    )}
                </div>
            </section>
        </main>
    )
}



function Stories() {
    const [stories, setStories] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        async function fetchStories() {
            const { data, error } = await supabase
                .from('stories')
                .select('*')
                .eq('published', true)
                .order('id', { ascending: false })

            if (!active) return

            if (error) {
                console.error('Stories yüklenemedi:', error.message)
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

    return (
        <main>
            <section className="journal-section" id="blog">
                <div className="section-heading">
                    <span className="eyebrow">MY LITTLE DIARY</span>
                    <h2>Stories & little moments.</h2>
                    <p>A collection of thoughts, memories and things I love.</p>
                </div>

                <div className="journal-grid">
                    {loading ? (
                        <p>Loading stories...</p>
                    ) : stories.length === 0 ? (
                        <p>New stories are coming soon ♡</p>
                    ) : (
                        stories.map((story, index) => (
                            <Link
                                to={`/stories/${story.slug}`}
                                className="journal-card"
                                key={story.id}
                            >
                                <div className={`journal-image journal-image-${['one', 'two', 'three'][index % 3]}`}>
                                    <img
                                        src={story.image_url || '/images/journal-01-cafe.webp'}
                                        alt={story.title}
                                    />
                                    <span>{String(index + 1).padStart(2, '0')}</span>
                                </div>

                                <div className="journal-content">
                                    <span className="journal-category">
                                        {story.category || 'LIFESTYLE'}
                                    </span>
                                    <h3>{story.title}</h3>
                                    <p>{story.excerpt}</p>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </section>
        </main>
    )
}


function StoryDetail() {
    const { slug } = useParams()
    const [story, setStory] = useState(null)
    const [loading, setLoading] = useState(true)

    const readingTime = Math.max(
        1,
        Math.ceil((story?.content || '').trim().split(/\s+/).filter(Boolean).length / 200)
    )
    const fallbackStories = {
        'new-chapter': {
            title: 'A new chapter begins',
            category: 'MY THOUGHTS',
            image_url: '/images/journal-02-outfit.jpeg',
            content: "Every new chapter brings new dreams, new hopes and beautiful possibilities. I'm excited for all the little adventures waiting for me."
        },
        'perfect-day': {
            title: 'My kind of perfect day',
            category: 'DAILY LIFE',
            image_url: '/images/journal-03-sunset.jpeg',
            content: 'Slow mornings, beautiful views, good coffee and the people who make life special. Sometimes, a perfect day is simply made of little things.'
        }
    }

    useEffect(() => {
        let active = true

        async function fetchStory() {
            const { data, error } = await supabase
                .from('stories')
                .select('*')
                .eq('slug', slug)
                .eq('published', true)
                .maybeSingle()

            if (!active) return

            if (error) {
                console.error('Hikâye yüklenemedi:', error.message)
            }

            setStory(data || fallbackStories[slug] || null)
            setLoading(false)
        }

        
        fetchStory()

        return () => {
            active = false
        }
    }, [slug, fallbackStories])

    if (loading) {
        return <main><p>Loading story...</p></main>
    }

    if (!story) {
        return (
            <main>
                <h2>Story not found ♡</h2>
                <Link to="/stories">Back to Stories</Link>
            </main>
        )
    }

    return (
        <main className="story-detail-page">
            <section className="story-detail">
                <div className="story-back-wrapper">
                    <Link to="/stories" className="story-back">
                        ← BACK TO STORIES
                    </Link>
                </div>

                <span className="eyebrow">
                    {story.category || 'LIFESTYLE'}
                </span>

                <h1>{story.title}</h1>
                <p className="story-date">A LITTLE MEMORY</p>
                <p className="story-reading-time">
                    {readingTime} MIN READ
                </p>

                
                {story.image_url && (
                    <img
                        src={story.image_url}
                        alt={story.title}
                        className="story-detail-image"
                    />
                )}

                <p className="story-detail-text">
                    {story.content}
                </p>

                <p className="about-signature">With love, Hilal ♡</p>
            </section>
        </main>
    )
}



function Vlogs() {
    const [playingVideo, setPlayingVideo] = useState(null)
    const [videos, setVideos] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        async function fetchVlogs() {
            const { data, error } = await supabase
                .from('vlogs')
                .select('*')
                .eq('published', true)
                .order('display_order', { ascending: true })

            if (!active) return

            if (error) {
                console.error('Videolar yüklenemedi:', error.message)
            } else {
                setVideos(data || [])
            }

            setLoading(false)
        }

        fetchVlogs()

        return () => {
            active = false
        }
    }, [])

    function getVideoId(url) {
        if (!url) return null

        const match = url.match(
            /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
        )

        return match ? match[1] : null
    }

    function getStartTime(url) {
        if (!url) return 0

        const match = url.match(/[?&](?:start|t)=(\d+)/)
        return match ? Number(match[1]) : 0
    }

    return (
        <main className="vlogs-page">
            <section className="vlog-section" id="vlogs">
                <div className="section-heading">
                    <span className="eyebrow">VIDEOS & MEMORIES</span>
                    <h2>Watch my world.</h2>
                    <p>Little moments captured on camera.</p>
                </div>

                <div className="vlog-channel-link">
                    <a
                        href="https://www.youtube.com/@hilalily0"
                        target="_blank"
                        rel="noreferrer"
                        className="social-button"
                    >
                        WATCH ON YOUTUBE ↗
                    </a>
                </div>

                {loading ? (
                    <p>Loading videos...</p>
                ) : videos.length === 0 ? (
                    <p>New videos are coming soon ♡</p>
                ) : (
                    <div className="video-grid">
                        {videos.map((video) => {
                            const videoId = getVideoId(video.video_url)

                            if (!videoId) return null

                            const start = getStartTime(video.video_url)
                            const thumbnail = video.thumbnail_url ||
                                `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`

                            return (
                                <div className="video-card" key={video.id}>
                                    <div className="video-frame">
                                        {playingVideo === video.id ? (
                                            <iframe
                                                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&start=${start}`}
                                                title={video.title}
                                                allow="autoplay; encrypted-media"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <button
                                                className="video-thumbnail"
                                                onClick={() => setPlayingVideo(video.id)}
                                                aria-label={`${video.title} videosunu oynat`}
                                            >
                                                <img
                                                    src={thumbnail}
                                                    alt={video.title}
                                                />
                                                <span className="video-play">▶</span>
                                            </button>
                                        )}
                                    </div>

                                    <p>{video.title}</p>
                                    {video.description && (
                                        <p>{video.description}</p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </section>
        </main>
    )
}



function Gallery() {
    const [images, setImages] = useState([])
    const [selectedIndex, setSelectedIndex] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        async function fetchImages() {
            const { data, error } = await supabase
                .from('gallery')
                .select('*')
                .eq('published', true)
                .order('display_order', { ascending: true })

            if (!active) return

            if (error) {
                console.error('Gallery yüklenemedi:', error.message)
            } else {
                setImages((data || []).map((photo) => ({
                    src: photo.image_url,
                    alt: photo.title || 'Hilal gallery photo',
                    id: photo.id
                })))
            }

            setLoading(false)
        }

        fetchImages()

        return () => {
            active = false
        }
    }, [])

    const previousImage = () => {
        setSelectedIndex((current) =>
            (current - 1 + images.length) % images.length
        )
    }

    const nextImage = () => {
        setSelectedIndex((current) =>
            (current + 1) % images.length
        )
    }

    return (
        <main className="gallery-section">
            <div className="section-heading">
                <span className="eyebrow">MY PHOTO DIARY</span>
                <h2>Little pieces of my world.</h2>
                <p>A collection of moments I want to remember.</p>
            </div>

            {loading ? (
                <p>Loading photos...</p>
            ) : images.length === 0 ? (
                <p className="gallery-empty">
                    New memories are coming soon ♡
                </p>
            ) : (
                <div className="gallery-grid">
                    {images.map((photo, index) => (
                        <button
                            className={`gallery-item gallery-item-${(index % 9) + 1}`}
                            key={photo.id}
                            onClick={() => setSelectedIndex(index)}
                        >
                            <img src={photo.src} alt={photo.alt} />
                        </button>
                    ))}
                </div>
            )}

            {selectedIndex !== null && images[selectedIndex] && (
                <div
                    className="gallery-lightbox"
                    onClick={() => setSelectedIndex(null)}
                >
                    <button
                        className="gallery-close"
                        onClick={() => setSelectedIndex(null)}
                    >
                        ×
                    </button>

                    <button
                        className="gallery-arrow gallery-prev"
                        onClick={(e) => {
                            e.stopPropagation()
                            previousImage()
                        }}
                    >
                        ‹
                    </button>

                    <img
                        src={images[selectedIndex].src}
                        alt={images[selectedIndex].alt}
                        onClick={(e) => e.stopPropagation()}
                    />

                    <button
                        className="gallery-arrow gallery-next"
                        onClick={(e) => {
                            e.stopPropagation()
                            nextImage()
                        }}
                    >
                        ›
                    </button>

                    <span className="gallery-counter">
                        {selectedIndex + 1} / {images.length}
                    </span>
                </div>
            )}
        </main>
    )
}



function FollowMe() {
    return (
        <main>
            <section className="contact-section" id="contact">
                <div className="contact-content">
                    <span className="eyebrow">LET'S BE FRIENDS</span>

                    <img
                        src="/images/instagram-profile.webp"
                        alt="Hilal"
                        className="follow-profile"
                    />

                    <h2>Follow my little world.</h2>

                    <p>
                        More moments, more memories and a little bit of Hilal.
                    </p>

                    <div className="social-buttons">
                        <a
                            href="https://www.instagram.com/hilalily0/"
                            target="_blank"
                            rel="noreferrer"
                            className="social-button"
                        >
                            INSTAGRAM ↗
                        </a>

                        <a
                            href="https://www.youtube.com/@hilalily0"
                            target="_blank"
                            rel="noreferrer"
                            className="social-button"
                        >
                            YOUTUBE ↗
                        </a>
                    </div>

                    <span className="contact-note">WITH LOVE, HILAL ♡</span>
                </div>
            </section>
        </main>
    )
}




function App() {
    

    
    
    const location = useLocation()
    useEffect(() => {
        document.body.classList.toggle(
            'admin-page',
            location.pathname.startsWith('/admin')
        )
    }, [location.pathname])
    const lastTrackedPath = useRef(null)
    const [visitorId] = useState(() => {
        let id = localStorage.getItem('hilalily_visitor_id')

        if (!id) {
            id = crypto.randomUUID()
            localStorage.setItem('hilalily_visitor_id', id)
        }

        return id
    })
    useEffect(() => {
        if (location.pathname.startsWith('/admin')) return

        if (lastTrackedPath.current === location.pathname) return

        lastTrackedPath.current = location.pathname

        const trackPageView = async () => {
            const { error } = await supabase
                .from('page_views')
                .insert([
                    {
                        page_path: location.pathname,
                        visitor_id: visitorId
                    }
                ])

            if (error) {
                console.error('Ziyaret kaydedilemedi:', error)
            }
        }

        trackPageView()
    }, [location.pathname, visitorId])

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('show')
                        observer.unobserve(entry.target)
                    }
                })
            },
            { threshold: 0.15 }
        )

        const elements = document.querySelectorAll('.reveal')
        elements.forEach((element) => observer.observe(element))

        return () => observer.disconnect()
    }, [location.pathname])

    useEffect(() => {
        async function testConnection() {
            const { data, error } = await supabase.auth.getSession()

            if (error) {
                console.log('Supabase yanıtı:', error.message)
            } else {
                console.log('Supabase istemcisi hazır!', data.session ? 'Oturum açık' : 'Oturum yok')
            }
        }

        testConnection()
    }, [])

    return (

        <>
            {location.pathname !== '/admin' && (
                <nav className="navbar">
                    <Link to="/" className="logo">HILALILY</Link>
                    <div className="nav-links">
                        <Link to="/">HOME</Link>
                        <Link to="/discover">MY WORLD</Link>
                        <Link to="/stories">STORIES</Link>
                        <Link to="/vlogs">VLOGS</Link>
                        <Link to="/gallery">GALLERY</Link>
                        <Link to="/follow">FOLLOW ME</Link>
                    </div>
                </nav>
            )}

            <Routes>
                <Route path="/" element={<div className="page-animation"><Home /></div>} />
                <Route path="/discover" element={<div className="page-animation"><Discover /></div>} />
                <Route path="/stories" element={<div className="page-animation"><Stories /></div>} />
                <Route path="/stories/:slug" element={<div className="page-animation"><StoryDetail /></div>} />
                <Route path="/vlogs" element={<div className="page-animation"><Vlogs /></div>} />
                <Route path="/follow" element={<div className="page-animation"><FollowMe /></div>} />
                <Route path="/gallery" element={<div className="page-animation"><Gallery /></div>} />
                <Route path="/admin" element={<Admin />} />
            </Routes>
            {location.pathname !== '/admin' && (
                <footer>
                    <p>© 2026 HILALILY. MADE WITH LOVE ♡</p>
                </footer>
            )}
        </>
    )
}

export default App
