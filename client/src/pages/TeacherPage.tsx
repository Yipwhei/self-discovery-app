// client/src/pages/TeacherPage.tsx
import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function TeacherPage() {
    const { user } = useAuth()
    const isTeacher = user?.role === 'TEACHER'

    const [classes, setClasses] = useState<any[]>([])
    const [students, setStudents] = useState<any[]>([])
    const [selectedStudent, setSelectedStudent] = useState<any>(null)
    const [newClassName, setNewClassName] = useState('')
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const load = async () => {
        setError('')
        try {
            const [classesRes, studentsRes] = await Promise.all([
                api.get('/teacher/classes'),
                api.get('/teacher/students'),
            ])
            setClasses(classesRes.data)
            setStudents(studentsRes.data)
        } catch (err: any) {
            setError(err.response?.data?.message || '載入班級資料失敗')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const handleCreateClass = async (e: FormEvent) => {
        e.preventDefault()
        const name = newClassName.trim()
        if (!name) {
            alert('請輸入班級名稱')
            return
        }

        setBusy(true)
        try {
            const res = await api.post('/teacher/classes', { name })
            alert(res.data.message || '班級建立成功')
            setNewClassName('')
            await load()
        } catch (err: any) {
            alert(err.response?.data?.message || '建立班級失敗')
        } finally {
            setBusy(false)
        }
    }

    const handleDeleteClass = async (cls: any) => {
        if (!confirm(`確定要刪除班級「${cls.name}」嗎？班上學生將變成未指派狀態。`)) {
            return
        }

        setBusy(true)
        try {
            const res = await api.delete(`/teacher/classes/${cls.id}`)
            alert(res.data.message || '班級已刪除')
            await load()
        } catch (err: any) {
            alert(err.response?.data?.message || '刪除班級失敗')
        } finally {
            setBusy(false)
        }
    }

    const handleAssignClass = async (studentId: string, classId: string) => {
        setBusy(true)
        try {
            const res = await api.patch(`/teacher/students/${studentId}/class`, {
                classId: classId || null,
            })
            alert(res.data.message)
            await load()
        } catch (err: any) {
            alert(err.response?.data?.message || '指派班級失敗')
        } finally {
            setBusy(false)
        }
    }

    if (loading) return <div style={{ padding: 20 }}>載入中...</div>

    if (error) {
        return (
            <div style={{ padding: 20 }}>
                <p style={{ color: 'red' }}>{error}</p>
                <button
                    onClick={() => {
                        setLoading(true)
                        load()
                    }}
                    style={{ cursor: 'pointer' }}
                >
                    重新載入
                </button>
            </div>
        )
    }

    return (
        <div style={{ maxWidth: 1000, margin: '50px auto', padding: 20 }}>
            <h2>導師管理後台</h2>
            <Link to="/">回到首頁</Link>
            <hr style={{ margin: '20px 0' }} />

            {!isTeacher && (
                <p style={{ backgroundColor: '#fff8e1', padding: 10, borderRadius: 5 }}>
                    管理員僅能查看班級與學生資料；建立／刪除班級及分配學生請由導師操作。
                </p>
            )}

            <h3>所有班級 ({classes.length})</h3>
            {classes.length === 0 && <p style={{ color: 'gray' }}>目前沒有任何班級。</p>}
            {classes.length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f0f0f0', textAlign: 'left' }}>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>班級名稱</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>導師</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>學生人數</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {classes.map((cls: any) => (
                            <tr key={cls.id}>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>{cls.name}</td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {cls.teacher?.nickname || '（未指派）'}
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {cls._count?.students ?? 0} 人
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {isTeacher ? (
                                        <button
                                            onClick={() => handleDeleteClass(cls)}
                                            disabled={busy}
                                            style={{ cursor: busy ? 'not-allowed' : 'pointer', color: '#c62828' }}
                                        >
                                            刪除班級
                                        </button>
                                    ) : (
                                        <span style={{ color: 'gray' }}>-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {isTeacher && (
                <form onSubmit={handleCreateClass} style={{ marginTop: 20, display: 'flex', gap: 8 }}>
                    <input
                        value={newClassName}
                        onChange={(e) => setNewClassName(e.target.value)}
                        placeholder="輸入新班級名稱"
                        style={{ padding: 8, flex: 1, maxWidth: 300 }}
                    />
                    <button
                        type="submit"
                        disabled={busy}
                        style={{ padding: '8px 16px', cursor: busy ? 'not-allowed' : 'pointer' }}
                    >
                        建立班級
                    </button>
                </form>
            )}

            <hr style={{ margin: '30px 0' }} />

            <h3>學生班級分配 ({students.length} 人)</h3>
            {students.length === 0 && <p style={{ color: 'gray' }}>目前沒有學生。</p>}

            {students.length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f0f0f0', textAlign: 'left' }}>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>學生姓名</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>目前班級</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>完成測驗數</th>
                            <th style={{ padding: 10, border: '1px solid #ccc' }}>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student: any) => (
                            <tr key={student.id}>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>{student.nickname}</td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {isTeacher ? (
                                        <select
                                            value={student.classId || ''}
                                            onChange={(e) => handleAssignClass(student.id, e.target.value)}
                                            disabled={busy}
                                            style={{ padding: 5, maxWidth: 220 }}
                                        >
                                            <option value="">（未指派）</option>
                                            {classes.map((c: any) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}（{c._count?.students ?? 0} 人）
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span>{student.class?.name || '（未指派）'}</span>
                                    )}
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {student.journeys.length} 次
                                </td>
                                <td style={{ padding: 10, border: '1px solid #ccc' }}>
                                    {student.journeys.length > 0 ? (
                                        <button
                                            onClick={() => setSelectedStudent(student)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            查看最新報告
                                        </button>
                                    ) : (
                                        <span style={{ color: 'gray' }}>尚未完成</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* 學生報告彈出視窗 */}
            {selectedStudent && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <div
                        style={{
                            backgroundColor: 'white',
                            padding: 30,
                            borderRadius: 8,
                            maxWidth: 500,
                            width: '100%',
                        }}
                    >
                        <h3>{selectedStudent.nickname} 的最新報告</h3>

                        {/* 這裡直接顯示 JSON 數據，若想看圖表可將 Recharts 元件搬過來 */}
                        <pre
                            style={{
                                backgroundColor: '#f4f4f4',
                                padding: 15,
                                borderRadius: 5,
                                overflow: 'auto',
                                maxHeight: 300,
                            }}
                        >
                            {JSON.stringify(selectedStudent.journeys[0]?.report, null, 2)}
                        </pre>

                        <button
                            onClick={() => setSelectedStudent(null)}
                            style={{ marginTop: 20, padding: 10, width: '100%' }}
                        >
                            關閉
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
