// client/src/pages/HistoryPage.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

type JourneyReport = {
    topTraits?: string[]
    personality?: string
    stressLevel?: string
    mbtiTendency?: string
    summaryText?: string
    animalIsland?: any
    mindEscape?: any
}

type Journey = {
    id: string
    status: string
    createdAt: string
    results?: Record<string, any> | null  // ✅ 新增 results 欄位
    report?: JourneyReport | null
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

            {journeys.map(j => {
                // ✅ 1. 判斷這次旅程包含了哪些遊戲 (相容新舊資料結構)
                const hasAnimal = !!(j.report?.animalIsland || j.results?.animalIsland)
                const hasMind = !!(j.report?.mindEscape || j.results?.mindEscape)

                const games = []
                if (hasAnimal) games.push('動物島求生')
                if (hasMind) games.push('心理狀態密室逃脫')

                // 組合前綴，例如："[ 動物島求生 + 心理狀態密室逃脫 ] "
                const gamePrefix = games.length > 0 ? `[ ${games.join(' + ')} ] ` : ''

                // ✅ 2. 智慧判斷標題，並加上遊戲名稱
                const title = j.report?.topTraits?.length
                    ? `${gamePrefix}主要特質：${j.report.topTraits.join('、')}`
                    : j.report?.personality
                        ? `${gamePrefix}性格傾向：${j.report.personality}`
                        : `${gamePrefix}自我認識報告`

                // ✅ 3. 組合副標題（MBTI 與 壓力）
                const subtitle = [
                    j.report?.mbtiTendency && `MBTI: ${j.report.mbtiTendency.replace(/_/g, '?')}`,
                    j.report?.stressLevel && `壓力: ${j.report.stressLevel}`
                ].filter(Boolean).join(' ｜ ')

                return (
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
                            backgroundColor: '#fff'
                        }}
                    >
                        <div>
                            <div style={{ fontWeight: 'bold', fontSize: 16 }}>
                                {title}
                            </div>
                            {subtitle && (
                                <div style={{ color: '#666', fontSize: 13, marginTop: 4 }}>
                                    {subtitle}
                                </div>
                            )}
                            <div style={{ color: 'gray', fontSize: 13, marginTop: 4 }}>
                                {new Date(j.createdAt).toLocaleString('zh-TW')}
                            </div>
                        </div>
                        <Link to={`/report/${j.id}`}>
                            <button style={{ padding: '8px 16px', cursor: 'pointer', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: 4 }}>
                                查看報告
                            </button>
                        </Link>
                    </div>
                )
            })}
        </div>
    )
}