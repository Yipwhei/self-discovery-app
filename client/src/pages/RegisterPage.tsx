import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'

export default function RegisterPage() {
    const [nickname, setNickname] = useState('')
    const [password, setPassword] = useState('')
    const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT')
    const [msg, setMsg] = useState('')
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMsg('')
        setError('')
        setSubmitting(true)
        try {
            const res = await api.post('/auth/register', { nickname, password, role })
            setMsg(res.data.message)
            if (role === 'STUDENT') setTimeout(() => navigate('/login'), 1200)
        } catch (err: any) {
            setError(err.response?.data?.message || '註冊失敗')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div style={{ maxWidth: 400, margin: '100px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
            <h2>建立新帳號</h2>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {msg && <p style={{ color: 'green' }}>{msg}</p>}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input value={nickname} onChange={e => setNickname(e.target.value)} placeholder="暱稱" required />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="密碼（至少 6 字元）" required />
                <select value={role} onChange={e => setRole(e.target.value as 'STUDENT' | 'TEACHER')}>
                    <option value="STUDENT">學生</option>
                    <option value="TEACHER">導師（需管理員審批）</option>
                </select>
                <button type="submit" disabled={submitting} style={{ padding: 10, cursor: 'pointer' }}>
                    {submitting ? '送出中...' : '註冊'}
                </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 16 }}>
                已有帳號？<Link to="/login">前往登入</Link>
            </p>
        </div>
    )
}
