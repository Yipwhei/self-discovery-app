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
    aiQuiz?: any
    clutterRoom?: any // 🌟 補上這個型別
}

type Journey = {
    id: string
    status: string
    createdAt: string
    results?: Record<string, any> | null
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
                const hasAnimal = !!(j.report?.animalIsland || j.results?.animalIsland)
                const hasMind = !!(j.report?.mindEscape || j.results?.mindEscape)
                const hasAiQuiz = !!(j.report?.aiQuiz || j.results?.aiQuiz)
                // 🌟 正確宣告 hasClutter
                const hasClutter = !!(j.report?.clutterRoom || j.results?.clutterRoom)

                const games: string[] = []
                if (hasAnimal) games.push('動物島求生')
                if (hasMind) games.push('心理狀態密室逃脫')
                if (hasAiQuiz) games.push('AI 心理小測驗')
                // 🌟 加入亂中有序標籤
                if (hasClutter) games.push('亂中有序')

                const gamePrefix = games.length > 0 ? `[ ${games.join(' + ')} ] ` : ''

                // 🌟 優先抓取 clutterRoom 的 topTraits
                const traits = j.report?.topTraits?.length
                    ? j.report.topTraits
                    : (j.report?.clutterRoom?.topTraits ?? j.report?.aiQuiz?.topTraits ?? [])

                const title = traits.length > 0
                    ? `${gamePrefix}主要特質：${traits.join('、')}`
                    : j.report?.personality
                        ? `${gamePrefix}性格傾向：${j.report.personality}`
                        : `${gamePrefix}自我認識報告`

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