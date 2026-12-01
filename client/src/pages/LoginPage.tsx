// client/src/pages/LoginPage.tsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, Navigate, useNavigate } from 'react-router-dom'

export default function LoginPage() {
    const [nickname, setNickname] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const { login, user, loading } = useAuth()
    const navigate = useNavigate()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        try {
            await login(nickname, password)
            navigate('/')
        } catch (err: any) {
            setError(err.response?.data?.message || '登入失敗')
        }
    }

    // 已登入就直接回首頁，避免重複登入
    if (!loading && user) return <Navigate to="/" replace />

    return (
        <div style={{ maxWidth: 400, margin: '100px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
            <h2>自我認識測驗 - 登入</h2>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input value={nickname} onChange={e => setNickname(e.target.value)} placeholder="暱稱" required />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="密碼" required />
                <button type="submit" style={{ padding: 10, cursor: 'pointer' }}>登入</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 16 }}>
                還沒有帳號？<Link to="/register">建立新帳號</Link>
            </p>
        </div>
    )
}
