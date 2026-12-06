
import { useSearchParams } from 'react-router-dom'
import StoriesManager from './StoriesManager'
import GalleryManager from './GalleryManager'
import VlogsManager from './VlogsManager'
import MyWorldManager from './MyWorldManager'
import AnalyticsManager from './AnalyticsManager'

function AdminDashboard({ onLogout }) {
    const [searchParams, setSearchParams] = useSearchParams()
    const activeSection = searchParams.get('section')

    if (activeSection === 'Analytics') {
        return (
            <div>
                <button
                    className="dashboard-back-button"
                    onClick={() => setSearchParams({})}
                >
                    ← Yönetim Paneline Dön
                </button>
                <AnalyticsManager />
            </div>
        )
    }

    const sections = [
        {
            number: '01',
            title: 'Stories',
            description: 'Hikâyelerini ekle ve düzenle.',
            icon: '♡'
        },
        {
            number: '02',
            title: 'Gallery',
            description: 'Fotoğraflarını yükle ve yönet.',
            icon: '✧'
        },
        {
            number: '03',
            title: 'Vlogs',
            description: 'YouTube videolarını yönet.',
            icon: '▷'
        },
        {
            number: '04',
            title: 'My World',
            description: 'Kişisel sayfanı güncelle.',
            icon: '୨୧'
        },
        {
            number: '05',
            title: 'Analytics',
            description: 'Ziyaretçilerini ve site istatistiklerini takip et.',
            icon: '▥'
        }
    ]

    if (activeSection === 'Stories') {
        return (
            <div>
                <button
                    className="dashboard-back-button"
                    onClick={() => setSearchParams({})}
                >
                    ← Yönetim Paneline Dön
                </button>
                <StoriesManager />
            </div>
        )
    }

    if (activeSection === 'Gallery') {
        return (
            <div>
                <button
                    className="dashboard-back-button"
                    onClick={() => setSearchParams({})}
                >
                    ← Yönetim Paneline Dön
                </button>
                <GalleryManager />
            </div>
        )
    }

    if (activeSection === 'Vlogs') {
        return (
            <div>
                <button
                    className="dashboard-back-button"
                    onClick={() => setSearchParams({})}
                >
                    ← Yönetim Paneline Dön
                </button>
                <VlogsManager />
            </div>
        )
    }

    if (activeSection === 'My World') {
        return (
            <div>
                <button
                    className="dashboard-back-button"
                    onClick={() => setSearchParams({})}
                >
                    ← Yönetim Paneline Dön
                </button>
                <MyWorldManager />
            </div>
        )
    }

    return (
        <main className="admin-dashboard">
            <header className="dashboard-header">
                <div>
                    <span className="dashboard-brand">HILALILY</span>
                    <h1>Your Little World</h1>
                    <p>Welcome to your personal space, Hilal ♡</p>
                </div>

                <button onClick={onLogout}>
                    Çıkış Yap
                </button>
            </header>

            <section className="dashboard-welcome">
                <span>YOUR PERSONAL ADMIN SPACE</span>
                <h2>Everything in one place.</h2>
                <p>
                    Manage your stories, memories and little moments.
                </p>
            </section>

            <section className="dashboard-grid">
                {sections.map((section) => (
                    <article
                        className="dashboard-card"
                        key={section.number}
                        onClick={() => setSearchParams({ section: section.title })}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                setSearchParams({ section: section.title })
                            }
                        }}
                    >
                        <div className="dashboard-card-top">
                            <span>{section.number}</span>
                            <span className="dashboard-icon">
                                {section.icon}
                            </span>
                        </div>

                        <h3>{section.title}</h3>
                        <p>{section.description}</p>
                    </article>
                ))}
            </section>

            <footer className="dashboard-footer">
                MADE WITH LOVE ♡ HILALILY
            </footer>
        </main>
    )
}

export default AdminDashboard
