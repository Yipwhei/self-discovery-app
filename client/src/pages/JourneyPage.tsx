// client/src/pages/JourneyPage.tsx
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import AnimalIsland from '../games/animalIsland/AnimalIsland'
import MindEscape from '../games/mindEscape/MindEscape'
import AiQuiz from '../games/aiQuiz/AiQuiz'
import ClutterRoom from '../games/clutterRoom/ClutterRoom'

type GameKey = 'animal' | 'mindEscape' | 'aiQuiz' | 'clutterRoom'

type GameSlot = {
    key: GameKey
    enabled: boolean
    title?: string
    desc?: string
    icon?: string
}

const GAME_SLOTS: GameSlot[] = [
    { key: 'animal', enabled: true, title: '動物島求生', desc: '選出你最想一起生存的動物', icon: '🏝️' },
    { key: 'mindEscape', enabled: true, title: '心理狀態密室逃脫', desc: '走過十個情境，看看自己的選擇地圖', icon: '🧩' },
    { key: 'aiQuiz', enabled: true, title: 'AI 心理小測驗', desc: '與 AI 對話，探索專屬你的行為模式', icon: '🧠' },
    { key: 'clutterRoom', enabled: true, title: '雜亂房間', desc: '整理你的思緒，找出關鍵物品', icon: '🧹' },
]

export default function JourneyPage() {
    const navigate = useNavigate()
    const [selectedGame, setSelectedGame] = useState<GameKey | null>(null)
    const [journeyId, setJourneyId] = useState<string | null>(null)
    const [completed, setCompleted] = useState<Partial<Record<GameKey, boolean>>>({})
    const [saving, setSaving] = useState(false)

    // 🌟 用 ref 做同步鎖，避免 state 非同步導致連點穿透
    const savingRef = useRef(false)

    // 🌟 關鍵 1：每次開始新遊戲，先清空 journeyId
    const startGame = (key: GameKey) => {
        if (savingRef.current) return
        setJourneyId(null)
        setSelectedGame(key)
    }

    const handleGameComplete = async (gameKey: GameKey, gameType: string, data: any, stayOnPage = false) => {
        if (savingRef.current) return
        savingRef.current = true
        setSaving(true)

        let currentId = journeyId
        try {
            if (!currentId) {
                const res = await api.post('/journeys')
                currentId = res.data.journeyId
                setJourneyId(currentId)
            }

            await api.post(`/journeys/${currentId}/result`, { gameType, data })
            await api.post(`/journeys/${currentId}/complete`)

            setCompleted(prev => ({ ...prev, [gameKey]: true }))

            // 🌟 關鍵修改：如果 stayOnPage 為 true，就不清空 selectedGame
            if (!stayOnPage) {
                setSelectedGame(null)
            }
        } catch (err) {
            alert('儲存失敗，請看 console')
            console.error(err)
            throw err
        } finally {
            savingRef.current = false
            setSaving(false)
            setJourneyId(null)
        }
    }

    if (selectedGame === 'animal' || selectedGame === 'mindEscape' || selectedGame === 'aiQuiz' || selectedGame === 'clutterRoom') {
        return (
            <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
                <button
                    onClick={() => { if (!savingRef.current) setSelectedGame(null) }}
                    disabled={saving}
                    style={{ marginBottom: 16 }}
                >
                    ← 返回遊戲選擇
                </button>
                <hr />
                {selectedGame === 'animal' && (
                    <AnimalIsland onComplete={(d) => handleGameComplete('animal', 'animalIsland', d)} />
                )}
                {selectedGame === 'mindEscape' && (
                    <MindEscape onComplete={(d) => handleGameComplete('mindEscape', 'mindEscape', d)} />
                )}
                {selectedGame === 'aiQuiz' && (
                    <AiQuiz onComplete={(payload) => handleGameComplete('aiQuiz', 'aiQuiz', payload.answers)} />
                )}
                {selectedGame === 'clutterRoom' && (
                    <ClutterRoom
                        onComplete={(d) => handleGameComplete('clutterRoom', 'clutterRoom', d, true)}
                        onExit={() => setSelectedGame(null)} // 🌟 修改這裡：返回 JourneyPage
                    />
                )}
            </div>
        )
    }

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            <h1 style={{ marginBottom: 8 }}>選擇一個遊戲</h1>
            <p style={{ color: '#666', marginTop: 0 }}>完成遊戲後會回到這裡，可以再選其他遊戲。</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
                {GAME_SLOTS.map((slot) =>
                    slot.enabled ? (
                        <button
                            key={slot.key}
                            onClick={() => startGame(slot.key)}   // 🌟 改用 startGame
                            style={{
                                textAlign: 'left', padding: 20, minHeight: 150,
                                borderRadius: 12, border: '2px solid #4CAF50',
                                background: '#fff', cursor: 'pointer',
                            }}
                        >
                            <div style={{ fontSize: 32 }}>{slot.icon}</div>
                            <div style={{ fontSize: 18, fontWeight: 'bold', marginTop: 8 }}>{slot.title}</div>
                            <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>{slot.desc}</div>
                            {completed[slot.key] && (
                                <div style={{ fontSize: 13, color: '#4CAF50', marginTop: 8 }}>✅ 已完成</div>
                            )}
                        </button>
                    ) : (
                        <div key={slot.key} aria-disabled="true"
                            style={{ minHeight: 150, borderRadius: 12, border: '2px dashed #ddd', background: '#fafafa' }} />
                    )
                )}
            </div>
            <div style={{ marginTop: 32 }}>
                <button onClick={() => navigate('/')} style={{ padding: '10px 20px', cursor: 'pointer' }}>← 返回</button>
            </div>
        </div>
    )
}