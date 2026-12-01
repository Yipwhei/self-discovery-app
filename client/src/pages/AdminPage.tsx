// client/src/pages/AdminPage.tsx
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const STATUS_LABELS: Record<string, string> = {
    PENDING: '待審批',
    ACTIVE: '啟用中',
    INACTIVE: '已停用',
    REJECTED: '已拒絕',
}

const STATUS_COLORS: Record<string, string> = {
    PENDING: '#e6a700',
    ACTIVE: '#2e7d32',
    INACTIVE: '#757575',
    REJECTED: '#c62828',
}

export default function AdminPage() {
    const [users, setUsers] = useState<any[]>([])
    const [pending, setPending] = useState<any[]>([])
    const [classes, setClasses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const { user: currentUser } = useAuth()

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users')
            setUsers(res.data)
        } catch (error) {
            alert('載入失敗')
        } finally {
            setLoading(false)
        }
    }

    const loadPending = async () => {
        try {
            const res = await api.get('/admin/pending-teachers')
            setPending(res.data)
        } catch (error) {
            console.error('載入待審批導師失敗', error)
        }
    }

    const loadClasses = async () => {
        try {
            const res = await api.get('/admin/classes')
            setClasses(res.data)
        } catch (error) {
            console.error('載入班級失敗', error)
        }
    }

    const refreshAll = () => Promise.all([fetchUsers(), loadPending(), loadClasses()])

    useEffect(() => {
        refreshAll()
    }, [])

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            await api.patch(`/admin/users/${userId}/role`, { role: newRole })
            alert('角色更新成功！')
            refreshAll()
        } catch (error: any) {
            alert(error.response?.data?.message || '更新失敗')
        }
    }

    const decide = async (id: string, approve: boolean) => {
        try {
            const res = await api.patch(`/admin/users/${id}/approve`, { approve })
            alert(res.data.message)
            await refreshAll()
        } catch (error: any) {
            alert(error.response?.data?.message || '操作失敗')
        }
    }

    const handleDeleteUser = async (u: any) => {
        if (!confirm(`確定要刪除「${u.nickname}」的帳號嗎？此操作無法復原，該使用者的測驗紀錄也會一併刪除。`)) {
            return
        }

        try {
            const res = await api.delete(`/admin/users/${u.id}`)
            alert(res.data.message)
            await refreshAll()
        } catch (error: any) {
            alert(error.response?.data?.message || '刪除帳號失敗')
        }
    }

    if (loading) return <div style={{ padding: 20 }}>載入中...</div>

    return (
        <div style={{ maxWidth: 1000, margin: '50px auto', padding: 20 }}>
            <h2>系統管理後台</h2>
            <Link to="/">回到首頁</Link>
            <hr style={{ margin: '20px 0' }} />

            <h3>待審批的導師帳號</h3>
            {pending.length === 0 && <p>目前沒有待審批帳號。</p>}
            <ul>
                {pending.map(t => (
                    <li key={t.id} style={{ marginBottom: 8 }}>
                        {t.nickname}
                        <button onClick={() => decide(t.id, true)} style={{ marginLeft: 8 }}>核准</button>
                        <button onClick={() => decide(t.id, false)} style={{ marginLeft: 4 }}>拒絕</button>
                    </li>
                ))}
            </ul>

            <h3>使用者管理</h3>
            <p style={{ color: 'gray', fontSize: 14 }}>
                學生班級由導師後台統一管理，管理員僅能查看目前班級。
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
                <thead>
                    <tr style={{ backgroundColor: '#f0f0f0', textAlign: 'left' }}>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>ID</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>姓名 / 暱稱</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>角色</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>狀態</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>班級</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>測驗次數</th>
                        <th style={{ padding: 10, border: '1px solid #ccc' }}>操作</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => {
                        const managedClasses = classes.filter(c => c.teacher?.id === u.id)
                        return (
                            <tr key={u.id}>
                                <td style={{ padding: 10, border: '1px solid #ccc', color: 'gray', fontSize: 12 }}>{u.id}</td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>{u.nickname}</td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    <select
                                        value={u.role}
                                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                        disabled={currentUser?.id === u.id} // 禁止修改自己
                                        style={{ padding: 5 }}
                                    >
                                        <option value="STUDENT">學生</option>
                                        <option value="TEACHER">導師</option>
                                        <option value="ADMIN">管理員</option>
                                    </select>
                                    {currentUser?.id === u.id && <span style={{ fontSize: 12, color: 'gray', marginLeft: 5 }}>(你)</span>}
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc', color: STATUS_COLORS[u.status] || 'inherit', fontWeight: 'bold' }}>
                                    {STATUS_LABELS[u.status] || u.status}
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {u.role === 'STUDENT' ? (
                                        <span>{u.class?.name || '（未指派）'}</span>
                                    ) : u.role === 'TEACHER' ? (
                                        <span>
                                            {managedClasses.length > 0
                                                ? managedClasses.map((c: any) => c.name).join('、')
                                                : '（無班級）'}
                                        </span>
                                    ) : (
                                        <span style={{ color: 'gray' }}>-</span>
                                    )}
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>{u._count.journeys} 次</td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {u.role === 'TEACHER' && u.status !== 'ACTIVE' && u.id !== currentUser?.id && (
                                        <button onClick={() => decide(u.id, true)} style={{ cursor: 'pointer' }}>核准</button>
                                    )}
                                    {u.role === 'TEACHER' && u.status === 'ACTIVE' && u.id !== currentUser?.id && (
                                        <button onClick={() => decide(u.id, false)} style={{ cursor: 'pointer' }}>拒絕 / 停權</button>
                                    )}
                                    {u.role !== 'ADMIN' && u.id !== currentUser?.id ? (
                                        <button
                                            onClick={() => handleDeleteUser(u)}
                                            style={{ marginLeft: 8, cursor: 'pointer', color: '#c62828' }}
                                        >
                                            刪除帳號
                                        </button>
                                    ) : (
                                        <span style={{ color: 'gray' }}>-</span>
                                    )}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
