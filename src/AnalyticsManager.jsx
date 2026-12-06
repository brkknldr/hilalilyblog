
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function AnalyticsManager() {
    const [stats, setStats] = useState({
        total: 0,
        today: 0,
        week: 0,
        month: 0,
        uniqueVisitors: 0,
        pages: [],
        daily: [],
        monthlyDaily: []
    })

    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadAnalytics = async () => {
            const { data, error } = await supabase
                .from('page_views')
                .select('created_at, page_path')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Analytics yüklenemedi:', error)
                setLoading(false)
                return
            }

            const now = new Date()

            const todayStart = new Date(now)
            todayStart.setHours(0, 0, 0, 0)

            const weekStart = new Date(now)
            weekStart.setDate(now.getDate() - 6)
            weekStart.setHours(0, 0, 0, 0)

            const todayViews = data.filter(
                item => new Date(item.created_at) >= todayStart
            ).length

            const uniqueVisitors = new Set(
                data
                    .map(item => item.visitor_id)
                    .filter(Boolean)
            ).size

            const weekViews = data.filter(
                item => new Date(item.created_at) >= weekStart
            ).length

            const monthStart = new Date(now)
            monthStart.setDate(now.getDate() - 29)
            monthStart.setHours(0, 0, 0, 0)

            const monthViews = data.filter(
                item => new Date(item.created_at) >= monthStart
            ).length

            const pageCounts = {}

            data.forEach(item => {
                pageCounts[item.page_path] =
                    (pageCounts[item.page_path] || 0) + 1
            })

            const pages = Object.entries(pageCounts)
                .map(([path, count]) => ({ path, count }))
                .sort((a, b) => b.count - a.count)

            const daily = []

            for (let i = 6; i >= 0; i--) {
                const monthlyDaily = []

                for (let i = 29; i >= 0; i--) {
                    const date = new Date(now)
                    date.setDate(now.getDate() - i)
                    date.setHours(0, 0, 0, 0)

                    const nextDate = new Date(date)
                    nextDate.setDate(date.getDate() + 1)

                    const count = data.filter(item => {
                        const created = new Date(item.created_at)
                        return created >= date && created < nextDate
                    }).length

                    monthlyDaily.push({
                        label: date.toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'short'
                        }),
                        count
                    })
                }
                const date = new Date(now)
                date.setDate(now.getDate() - i)
                date.setHours(0, 0, 0, 0)

                const nextDate = new Date(date)
                nextDate.setDate(date.getDate() + 1)

                const count = data.filter(item => {
                    const created = new Date(item.created_at)
                    return created >= date && created < nextDate
                }).length

                daily.push({
                    label: date.toLocaleDateString('tr-TR', {
                        weekday: 'short'
                    }),
                    count
                })
            }

            const monthlyDaily = []

            for (let i = 29; i >= 0; i--) {
                const date = new Date(now)
                date.setDate(now.getDate() - i)
                date.setHours(0, 0, 0, 0)

                const nextDate = new Date(date)
                nextDate.setDate(date.getDate() + 1)

                const count = data.filter(item => {
                    const created = new Date(item.created_at)
                    return created >= date && created < nextDate
                }).length

                monthlyDaily.push({
                    label: date.toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'short'
                    }),
                    count
                })
            }

            setStats({
                total: data.length,
                today: todayViews,
                week: weekViews,
                month: monthViews,
                uniqueVisitors,
                pages,
                daily,
                monthlyDaily,
            })

            setLoading(false)
        }

        loadAnalytics()
    }, [])

    if (loading) {
        return <div className="analytics-manager">İstatistikler yükleniyor...</div>
    }

    const maxDaily = Math.max(...stats.daily.map(day => day.count), 1)

    return (
        <div className="analytics-manager">
            <h1>Site İstatistikleri</h1>
            <p>HILALILY ziyaretçi raporları ♡</p>

            <div className="analytics-grid">
                <div className="analytics-card">
                    <span>TOPLAM GÖRÜNTÜLENME</span>
                    <h2>{stats.total}</h2>
                </div>

               

                <div className="analytics-card">
                    <span>BUGÜNKÜ GÖRÜNTÜLENME</span>
                    <h2>{stats.today}</h2>
                </div>

                <div className="analytics-card">
                    <span>SON 7 GÜN</span>
                    <h2>{stats.week}</h2>
                </div>

                <div className="analytics-card">
                    <span>SON 30 GÜN</span>
                    <h2>{stats.month}</h2>
                </div>

                <div className="analytics-card">
                    <span>BENZERSİZ ZİYARETÇİ</span>
                    <h2>{stats.uniqueVisitors || 0}</h2>
                </div>
            </div>

            <div className="analytics-chart">
                <h2>Son 7 Günün Görüntülenmeleri</h2>

                <div className="analytics-chart-bars">
                    {stats.daily.map((day, index) => (
                        <div className="analytics-bar-column" key={index}>
                            <strong>{day.count}</strong>

                            <div className="analytics-bar-track">
                                <div
                                    className="analytics-bar"
                                    style={{
                                        height: `${Math.max(
                                            8,
                                            (day.count / maxDaily) * 160
                                        )}px`
                                    }}
                                />
                            </div>

                            <span>{day.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="analytics-chart">
                <h2>Son 30 Günün Görüntülenmeleri</h2>

                <div className="analytics-chart-bars monthly-chart">
                    {stats.monthlyDaily.map((day, index) => (
                        <div className="analytics-bar-column" key={index}>
                            <strong>{day.count}</strong>

                            <div className="analytics-bar-track">
                                <div
                                    className="analytics-bar"
                                    style={{
                                        height: `${Math.max(
                                            8,
                                            (day.count / Math.max(
                                                ...stats.monthlyDaily.map(d => d.count),
                                                1
                                            )) * 160
                                        )}px`
                                    }}
                                />
                            </div>

                            <span>{day.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="analytics-pages">
                <h2>En Çok Görüntülenen Sayfalar</h2>

                {stats.pages.length === 0 ? (
                    <p>Henüz ziyaret verisi bulunmuyor.</p>
                ) : (
                    stats.pages.map(page => (
                        <div className="analytics-page-row" key={page.path}>
                            <span>{page.path}</span>
                            <strong>{page.count} görüntülenme</strong>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default AnalyticsManager
