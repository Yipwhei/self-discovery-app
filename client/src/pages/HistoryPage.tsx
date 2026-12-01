// client/src/pages/HistoryPage.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

type Journey = {
    id: string
    status: string
    createdAt: string
    report?: { personality?: string; mbtiTendency?: string } | null
}

export default function HistoryPage() {
    const [journeys, setJourneys] = useState<Journey[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/journeys/history')
            .then(res => setJourneys(res.data))
            .catch(() => setError('載入歷史紀錄失敗，請稍後再試'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div style={{ textAlign: 'center', marginTop: 50 }}>載入中...</div>

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            <h2>歷史報告</h2>
            <Link to="/">回到首頁</Link>
            <hr style={{ margin: '20px 0' }} />

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {!error && journeys.length === 0 && (
                <p style={{ color: 'gray' }}>還沒有完成的測驗紀錄，去完成一次旅程吧！</p>
            )}

            {journeys.map(j => (
                <div
                    key={j.id}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 15,
                        marginBottom: 10,
                        border: '1px solid #ccc',
                        borderRadius: 8,
                    }}
                >
                    <div>
                        <div style={{ fontWeight: 'bold' }}>
                            {j.report?.personality || '未命名報告'}
                        </div>
                        <div style={{ color: 'gray', fontSize: 13, marginTop: 4 }}>
                            {new Date(j.createdAt).toLocaleString('zh-TW')}
                            {j.report?.mbtiTendency ? ` · MBTI 傾向：${j.report.mbtiTendency}` : ''}
                        </div>
                    </div>
                    <Link to={`/report/${j.id}`}>
                        <button style={{ padding: '8px 16px', cursor: 'pointer' }}>查看報告</button>
                    </Link>
                </div>
            ))}
        </div>
    )
}
