
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import AdminDashboard from './AdminDashboard'

function Admin() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [session, setSession] = useState(null)

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session)
        })

        const { data: listener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session)
            }
        )

        return () => listener.subscription.unsubscribe()
    }, [])

    async function handleLogin(e) {
        e.preventDefault()
        setLoading(true)
        setError('')

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) {
            setError('E-posta veya şifre hatalı. Tekrar dene.')
        } else {
            setSession(data.session)
            setPassword('')
        }

        setLoading(false)
    }

    async function handleLogout() {
        await supabase.auth.signOut()
        setSession(null)
    }

    if (session) {
        return <AdminDashboard onLogout={handleLogout} />
    }

    return (
        <main className="admin-login">
            <div className="admin-login-card">
                <h1>Welcome back, Hilal</h1>
                <p>Sign in to manage your little world.</p>

                <form onSubmit={handleLogin}>
                    <label htmlFor="admin-email">E-posta</label>
                    <input
                        id="admin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="E-posta adresin"
                        required
                    />

                    <label htmlFor="admin-password">Şifre</label>
                    <input
                        id="admin-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Şifren"
                        required
                    />

                    {error && <p className="admin-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>

                <span className="admin-login-footer">HILALILY ♡</span>
            </div>
        </main>
    )
}

export default Admin
