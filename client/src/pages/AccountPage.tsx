// client/src/pages/AccountPage.tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

const ROLE_LABELS: Record<string, string> = {
    STUDENT: '學生',
    TEACHER: '導師',
    ADMIN: '管理員',
}

export default function AccountPage() {
    const { user, refreshUser } = useAuth()

    const [nickname, setNickname] = useState(user?.nickname ?? '')
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [saving, setSaving] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setMessage('')

        if (newPassword && newPassword !== confirmPassword) {
            setError('兩次輸入的新密碼不一致')
            return
        }

        const payload: { nickname?: string; password?: string; currentPassword?: string } = {}
        const trimmed = nickname.trim()

        if (trimmed !== (user?.nickname ?? '')) {
            if (!trimmed) {
                setError('暱稱不可為空')
                return
            }
            payload.nickname = trimmed
        }

        if (newPassword) {
            if (newPassword.length < 6) {
                setError('新密碼至少 6 個字元')
                return
            }
            payload.password = newPassword
            payload.currentPassword = currentPassword
        }

        if (Object.keys(payload).length === 0) {
            setError('沒有變更任何資料')
            return
        }

        setSaving(true)
        try {
            const res = await api.patch('/me', payload)
            setMessage(res.data.message || '帳號資料已更新')
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
            await refreshUser()
        } catch (err: any) {
            setError(err.response?.data?.message || '更新失敗，請稍後再試')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div style={{ maxWidth: 450, margin: '80px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8 }}>
            <h2>我的帳號</h2>
            <p style={{ color: 'gray', fontSize: 14 }}>
                目前身分：{ROLE_LABELS[user?.role ?? ''] || user?.role}
            </p>

            {error && <p style={{ color: 'red' }}>{error}</p>}
            {message && <p style={{ color: 'green' }}>{message}</p>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span>帳號名稱（暱稱）</span>
                    <input value={nickname} onChange={e => setNickname(e.target.value)} placeholder="暱稱" required />
                </label>

                <hr style={{ margin: '4px 0' }} />
                <p style={{ margin: 0, fontSize: 13, color: 'gray' }}>若要修改密碼，請填寫以下欄位；不修改可留空。</p>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span>目前密碼</span>
                    <input
                        type="password"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        placeholder="修改密碼時必填"
                        autoComplete="current-password"
                    />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span>新密碼</span>
                    <input
                        type="password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="至少 6 個字元"
                        autoComplete="new-password"
                    />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span>確認新密碼</span>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="再輸入一次新密碼"
                        autoComplete="new-password"
                    />
                </label>

                <button type="submit" disabled={saving} style={{ padding: 10, marginTop: 8, cursor: 'pointer' }}>
                    {saving ? '儲存中...' : '儲存變更'}
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: 16 }}>
                <Link to="/">回到首頁</Link>
            </p>
        </div>
    )
}