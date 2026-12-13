// client/src/pages/ReportPage.tsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'

export default function ReportPage() {
    const { id } = useParams()
    const [report, setReport] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get(`/journeys/${id}`)
            .then(res => {
                setReport(res.data.report)
            })
            .catch(err => {
                console.error('載入報告失敗', err)
            })
            .finally(() => setLoading(false))
    }, [id])

    if (loading) return <div style={{ textAlign: 'center', marginTop: 50 }}>載入報告中...</div>
    if (!report) return <div style={{ textAlign: 'center', marginTop: 50, color: 'red' }}>找不到報告資料</div>

    // ✅ 先看節點裡有沒有，沒有就看最外層
    const dataSource = report.mindEscape || report.aiQuiz || report.animalIsland || report.clutterRoom || report

    const radarData = dataSource.radarData || report.radarData || [
        { subject: '力量', A: 20 }, { subject: '安全感', A: 20 },
        { subject: '適應力', A: 20 }, { subject: '好奇心', A: 20 }, { subject: '思考力', A: 20 }
    ]
    const barData = dataSource.barData || report.barData || [
        { name: '情緒溫度', value: 50 }, { name: '壓力指數', value: 50 }
    ]
    const summaryText = dataSource.summaryText || report.summaryText || '狀態綜合評估'

    // ✅ 特質文字
    const topTraits = dataSource.topTraits || report.topTraits || []
    const topTraitsText = topTraits.length ? topTraits.join('、') : '未知'

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            <h1>你的專屬自我認識報告</h1>
            <p style={{ color: 'gray', fontSize: 14 }}>
                {report.disclaimer || '此結果僅供自我認識參考，非心理診斷工具。'}
            </p>

            <div style={{ display: 'flex', gap: 20, marginTop: 30, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 300, border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
                    <h3>五大特質傾向</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <RadarChart data={radarData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" />
                            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        </RadarChart>
                    </ResponsiveContainer>
                    <p style={{ textAlign: 'center', fontWeight: 'bold' }}>
                        代表特質：{topTraitsText}
                    </p>
                </div>

                <div style={{ flex: 1, minWidth: 300, border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
                    <h3>情緒與壓力狀態</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={barData}>
                            <XAxis dataKey="name" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Bar dataKey="value" fill="#82ca9d" />
                        </BarChart>
                    </ResponsiveContainer>
                    <p style={{ textAlign: 'center', fontWeight: 'bold' }}>
                        {summaryText}
                    </p>
                </div>
            </div>

            <div style={{ marginTop: 30, textAlign: 'center' }}>
                <Link to="/">
                    <button style={{ padding: '10px 24px', fontSize: 16, cursor: 'pointer' }}>回首頁</button>
                </Link>
            </div>
        </div>
    )
}