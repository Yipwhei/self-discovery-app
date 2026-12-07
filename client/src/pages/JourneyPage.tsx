// client/src/pages/JourneyPage.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import AnimalIsland from '../games/animalIsland/AnimalIsland'
import MindEscape from '../games/mindEscape/MindEscape'

type GameKey = 'animal' | 'mindEscape' | 'blank1' | 'blank2'

type GameSlot = {
    key: GameKey
    enabled: boolean
    title?: string
    desc?: string
    icon?: string
}

// 目前可以玩「動物島求生」和「心理狀態密室逃脫」，其餘兩個先留白。
const GAME_SLOTS: GameSlot[] = [
    {
        key: 'animal',
        enabled: true,
        title: '動物島求生',
        desc: '選出你最想一起生存的動物',
        icon: '🏝️',
    },
    {
        key: 'mindEscape',
        enabled: true,
        title: '心理狀態密室逃脫',
        desc: '走過十個情境，看看自己的選擇地圖',
        icon: '🧩',
    },
    { key: 'blank1', enabled: false },
    { key: 'blank2', enabled: false },
]

export default function JourneyPage() {
    const navigate = useNavigate()
    const [selectedGame, setSelectedGame] = useState<GameKey | null>(null)
    const [journeyId, setJourneyId] = useState<string | null>(null)
    const [completed, setCompleted] = useState<Partial<Record<GameKey, boolean>>>({})
    const [saving, setSaving] = useState(false)

    const handleGameComplete = async (gameKey: GameKey, gameType: string, data: any) => {
        setSaving(true)
        try {
            let currentId = journeyId

            // 第一次完成遊戲時才建立旅程
            if (!currentId) {
                const res = await api.post('/journeys')
                currentId = res.data.journeyId
                setJourneyId(currentId)
            }

            // 1. 儲存這次遊戲的完整結果
            await api.post(`/journeys/${currentId}/result`, {
                gameType,
                data,
            })

            // 2. 立即完成旅程並產生報告，資料一次寫入 database
            await api.post(`/journeys/${currentId}/complete`)

            setCompleted((prev) => ({ ...prev, [gameKey]: true }))
            setSelectedGame(null) // 完成後回到遊戲選擇介面
        } catch (err) {
            alert('儲存失敗，請看 console')
            console.error(err)
        } finally {
            setSaving(false)
        }
    }

    // 遊戲進行中
    if (selectedGame === 'animal' || selectedGame === 'mindEscape') {
        return (
            <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
                <button
                    onClick={() => setSelectedGame(null)}
                    disabled={saving}
                    style={{ marginBottom: 16 }}
                >
                    ← 返回遊戲選擇
                </button>
                <hr />
                {selectedGame === 'animal' && (
                    <AnimalIsland
                        onComplete={(d) => handleGameComplete('animal', 'animalIsland', d)}
                    />
                )}
                {selectedGame === 'mindEscape' && (
                    <MindEscape
                        onComplete={(d) => handleGameComplete('mindEscape', 'mindEscape', d)}
                    />
                )}
            </div>
        )
    }

    // 遊戲選擇介面
    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            <h1 style={{ marginBottom: 8 }}>選擇一個遊戲</h1>
            <p style={{ color: '#666', marginTop: 0 }}>完成遊戲後會回到這裡，可以再選其他遊戲。</p>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 16,
                    marginTop: 24,
                }}
            >
                {GAME_SLOTS.map((slot) =>
                    slot.enabled ? (
                        <button
                            key={slot.key}
                            onClick={() => setSelectedGame(slot.key)}
                            style={{
                                textAlign: 'left',
                                padding: 20,
                                minHeight: 150,
                                borderRadius: 12,
                                border: '2px solid #4CAF50',
                                background: '#fff',
                                cursor: 'pointer',
                            }}
                        >
                            <div style={{ fontSize: 32 }}>{slot.icon}</div>
                            <div style={{ fontSize: 18, fontWeight: 'bold', marginTop: 8 }}>
                                {slot.title}
                            </div>
                            <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                                {slot.desc}
                            </div>
                            {completed[slot.key] && (
                                <div style={{ fontSize: 13, color: '#4CAF50', marginTop: 8 }}>
                                    ✅ 已完成
                                </div>
                            )}
                        </button>
                    ) : (
                        <div
                            key={slot.key}
                            aria-disabled="true"
                            style={{
                                minHeight: 150,
                                borderRadius: 12,
                                border: '2px dashed #ddd',
                                background: '#fafafa',
                            }}
                        />
                    )
                )}
            </div>
            <div style={{ marginTop: 32 }}>
                <button
                    onClick={() => navigate('/')}
                    style={{ padding: '10px 20px', cursor: 'pointer' }}
                >
                    ← 返回
                </button>
            </div>
        </div>
    )
}
