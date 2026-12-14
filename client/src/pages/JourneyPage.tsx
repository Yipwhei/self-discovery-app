// client/src/pages/JourneyPage.tsx
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useUser } from '../context/UserContext'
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

// 🌟 定義頭像與勳章的對應表
const AVATAR_ICONS: Record<string, string> = {
    avatar_cat: '🐱',
    avatar_dog: '🐶',
    avatar_hero: '🦸',
}
const BADGE_ICONS: Record<string, string> = {
    badge_star: '⭐',
    badge_crown: '👑',
}

export default function JourneyPage() {
    const navigate = useNavigate()
    // 🌟 取得星星、頭像與勳章
    const { stars, equippedAvatar, equippedBadge, addStars, refreshProfile } = useUser()

    const [selectedGame, setSelectedGame] = useState<GameKey | null>(null)
    const [journeyId, setJourneyId] = useState<string | null>(null)
    const [completed, setCompleted] = useState<Partial<Record<GameKey, boolean>>>({})
    const [saving, setSaving] = useState(false)

    const savingRef = useRef(false)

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

            addStars(2)
            await refreshProfile()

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
                        onExit={() => setSelectedGame(null)}
                    />
                )}
            </div>
        )
    }

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            {/* 頂部區塊 */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#f8f9fa',
                padding: '15px 20px',
                borderRadius: 8,
                marginBottom: 24,
                border: '1px solid #e9ecef'
            }}>

                {/* 🌟 左側：頭像 + 勳章 + 標題 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

                    {/* 頭像與勳章 (分開顯示) */}
                    <div style={{ display: 'flex', gap: 8 }}>
                        <div style={{
                            width: 50, height: 50, borderRadius: '50%', backgroundColor: '#fff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                            border: '2px solid #ddd', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}>
                            {equippedAvatar ? AVATAR_ICONS[equippedAvatar] || '👤' : '👤'}
                        </div>
                        <div style={{
                            width: 50, height: 50, borderRadius: '50%', backgroundColor: '#FFF8DC',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                            border: '2px solid #FFD700', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}>
                            {equippedBadge ? BADGE_ICONS[equippedBadge] || '🎖️' : '🎖️'}
                        </div>
                    </div>

                    {/* 標題區 */}
                    <div>
                        <h1 style={{ margin: 0, fontSize: 24 }}>選擇一個遊戲</h1>
                        <p style={{ color: '#666', margin: '4px 0 0 0', fontSize: 13 }}>
                            完成遊戲後會回到這裡，可以再選其他遊戲。
                        </p>
                    </div>
                </div>

                {/* 🌟 右側：星星數量 + 商店按鈕 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {/* 星星數量 */}
                    <div style={{
                        fontSize: 18,
                        fontWeight: 'bold',
                        color: '#B8860B',
                        background: '#FFF8DC',
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: '2px solid #FFD700',
                        whiteSpace: 'nowrap'
                    }}>
                        🌟 {stars} 顆星
                    </div>
                    {/* 商店按鈕 */}
                    <button
                        onClick={() => navigate('/shop')}
                        style={{
                            padding: '10px 16px',
                            background: '#FF9800',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        前往星星商店 🛒
                    </button>
                </div>
            </div>

            {/* 遊戲卡片列表 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                {GAME_SLOTS.map((slot) =>
                    slot.enabled ? (
                        <button
                            key={slot.key}
                            onClick={() => startGame(slot.key)}
                            style={{
                                textAlign: 'left', padding: 20, minHeight: 150,
                                borderRadius: 12, border: '2px solid #4CAF50',
                                background: '#fff', cursor: 'pointer',
                                transition: 'transform 0.2s, boxShadow 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <div style={{ fontSize: 32 }}>{slot.icon}</div>
                            <div style={{ fontSize: 18, fontWeight: 'bold', marginTop: 8 }}>{slot.title}</div>
                            <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>{slot.desc}</div>
                            {completed[slot.key] && (
                                <div style={{ fontSize: 13, color: '#4CAF50', marginTop: 8, fontWeight: 'bold' }}>✅ 已完成 (+2🌟)</div>
                            )}
                        </button>
                    ) : (
                        <div key={slot.key} aria-disabled="true"
                            style={{ minHeight: 150, borderRadius: 12, border: '2px dashed #ddd', background: '#fafafa' }} />
                    )
                )}
            </div>
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center' }}>
                <button
                    onClick={() => navigate('/')}
                    style={{ padding: '10px 24px', cursor: 'pointer', fontSize: 16 }}
                >
                    ← 返回首頁
                </button>
            </div>
        </div>
    )
}