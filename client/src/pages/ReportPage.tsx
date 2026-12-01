// client/src/pages/ReportPage.tsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function ReportPage() {
    const { id } = useParams()
    const [report, setReport] = useState<any>(null)

    useEffect(() => {
        // 這裡我們直接沿用歷史紀錄 API 來抓取
        api.get('/journeys/history').then(res => {
            const current = res.data.find((j: any) => j.id === id)
            if (current) setReport(current.report)
        })
    }, [id])

    if (!report) return <div style={{ textAlign: 'center', marginTop: 50 }}>載入報告中...</div>

    // 準備雷達圖資料（假資料示意，可根據你的性格特質擴充）
    const radarData = [
        { subject: '力量', A: report.personality === '力量與領導' ? 90 : 40 },
        { subject: '安全感', A: report.personality === '安全感與慢活' ? 90 : 50 },
        { subject: '適應力', A: report.personality === '適應與社交' ? 90 : 60 },
        { subject: '好奇心', A: report.personality === '玩樂與好奇' ? 90 : 70 },
        { subject: '思考力', A: report.personality === '思考與觀察' ? 90 : 80 },
    ]

    // 準備長條圖資料
    const barData = [
        { name: '情緒溫度', value: report.emotion.score },
        { name: '壓力指數', value: report.stressLevel === 'HIGH' ? 9 : report.stressLevel === 'MEDIUM' ? 6 : 3 },
    ]

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            <h1>你的專屬自我認識報告</h1>
            <p style={{ color: 'gray', fontSize: 14 }}>{report.disclaimer}</p>

            <div style={{ display: 'flex', gap: 20, marginTop: 30 }}>
                <div style={{ flex: 1, border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
                    <h3>性格特質傾向</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <RadarChart data={radarData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" />
                            <Radar dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        </RadarChart>
                    </ResponsiveContainer>
                    <p style={{ textAlign: 'center' }}>代表特質：{report.personality}</p>
                </div>

                <div style={{ flex: 1, border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
                    <h3>情緒與壓力狀態</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={barData}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="value" fill="#82ca9d" />
                        </BarChart>
                    </ResponsiveContainer>
                    <p style={{ textAlign: 'center' }}>MBTI 傾向：{report.mbtiTendency}</p>
                </div>
            </div>

            <div style={{ marginTop: 30, textAlign: 'center' }}>
                <Link to="/">
                    <button style={{ padding: 10, fontSize: 16 }}>回首頁</button>
                </Link>
            </div>
        </div>
    )
}
