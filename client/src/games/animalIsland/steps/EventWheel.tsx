// client/src/games/animalIsland/steps/EventWheel.tsx
import { useState, useRef } from 'react'
import { ANIMAL_META } from '../data/animals'
import { EVENTS, drawEvent, type IslandEvent } from '../data/events'
import type { AnimalKey, EventResponse, StepProps } from '../types'

type Props = StepProps<{ events: EventResponse[] }> & {
    team: AnimalKey[]
}

const ROUNDS = 2

// 輪盤每個事件的顏色 (對應 EVENTS 陣列)
const WHEEL_COLORS = ['#e3f2fd', '#fce4ec', '#e8f5e9', '#fff3e0', '#f3e5f5']
const TEXT_COLORS = ['#1565c0', '#c2185b', '#2e7d32', '#ef6c00', '#7b1fa2']

export default function EventWheel({ team, onNext }: Props) {
    const [currentEvent, setCurrentEvent] = useState<IslandEvent | null>(null)
    const [history, setHistory] = useState<EventResponse[]>([])
    const [spinning, setSpinning] = useState(false)

    // 控制輪盤旋轉角度
    const [rotation, setRotation] = useState(0)
    const currentRotationRef = useRef(0)

    const round = history.length
    const finished = round >= ROUNDS
    const totalSegments = EVENTS.length
    const segmentAngle = 360 / totalSegments

    const spin = () => {
        if (spinning || finished) return
        setSpinning(true)
        setCurrentEvent(null)

        // 1. 抽出事件與對應的索引
        const usedIds = history.map((h) => h.eventId)
        const drawn = drawEvent(usedIds)
        const targetIndex = EVENTS.findIndex((e) => e.id === drawn.id)

        // 2. 計算要旋轉的角度
        // 基礎旋轉圈數 (至少轉 5 圈)
        const extraSpins = 5 * 360
        // 每個區塊的中心角度 (例如 5 個事件，每個 72 度，中心點為 36, 108, 180...)
        const segmentCenter = targetIndex * segmentAngle + segmentAngle / 2

        // 因為指針在正上方 (0度)，所以要讓目標區塊轉到 0 度
        // 計算目標角度：360 - 區塊中心角度
        const targetAngle = 360 - segmentCenter

        // 累加角度 (保留目前的角度，確保每次都是順時針轉)
        const currentMod = currentRotationRef.current % 360
        const newRotation = currentRotationRef.current + extraSpins + (targetAngle - currentMod) + 360 // +360 避免負數

        currentRotationRef.current = newRotation
        setRotation(newRotation)

        // 3. 等動畫結束後顯示結果
        setTimeout(() => {
            setCurrentEvent(drawn)
            setSpinning(false)
        }, 4000) // 動畫時間 4 秒，需與下方的 transition 時間一致
    }

    const handleAssign = (animal: AnimalKey) => {
        if (!currentEvent) return
        const next = [...history, { eventId: currentEvent.id, animal }]
        setHistory(next)
        setCurrentEvent(null)
        currentRotationRef.current = currentRotationRef.current % 360 // 重置基準角度避免數字過大
        setRotation(currentRotationRef.current)
    }

    return (
        <div>
            <h3>Step 4：島嶼事件輪盤</h3>
            <p>
                島上發生事件了！轉一次輪盤，然後從你的求生隊伍中派一隻動物去處理。
                事件不評分，只記錄你的隊伍如何應對。
            </p>

            {/* 進度 */}
            <div style={{ fontSize: 13, color: '#666', marginBottom: 20, fontWeight: 'bold' }}>
                第 {Math.min(round + 1, ROUNDS)} / {ROUNDS} 輪
            </div>

            {/* 輪盤與結果區 */}
            {!finished && (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    marginBottom: 30,
                    padding: '20px',
                    background: '#fbfbfb',
                    borderRadius: '16px',
                    border: '1px solid #eee'
                }}>

                    {/* 輪盤容器 */}
                    <div style={{ position: 'relative', width: 300, height: 300, marginBottom: 20 }}>
                        {/* 頂部指針 */}
                        <div style={{
                            position: 'absolute',
                            top: -15,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 0,
                            height: 0,
                            borderLeft: '15px solid transparent',
                            borderRight: '15px solid transparent',
                            borderTop: '30px solid #333',
                            zIndex: 10,
                            filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.3))'
                        }} />

                        {/* 旋轉的輪盤本體 */}
                        <div style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            border: '8px solid #fff',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            position: 'relative',
                            overflow: 'hidden',
                            // 使用 conic-gradient 畫出區塊顏色
                            background: `conic-gradient(
                                ${EVENTS.map((_, i) => {
                                const start = i * segmentAngle;
                                const end = (i + 1) * segmentAngle;
                                return `${WHEEL_COLORS[i]} ${start}deg ${end}deg`;
                            }).join(', ')}
                            )`,
                            // 旋轉動畫設定：4秒，先快後慢 (cubic-bezier)
                            transform: `rotate(${rotation}deg)`,
                            transition: 'transform 4s cubic-bezier(0.17, 0.67, 0.1, 1)'
                        }}>
                            {/* 輪盤上的文字與 Icon */}
                            {EVENTS.map((event, i) => {
                                const angle = i * segmentAngle + segmentAngle / 2;
                                return (
                                    <div
                                        key={event.id}
                                        style={{
                                            position: 'absolute',
                                            top: '50%',
                                            left: '50%',
                                            transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                                            transformOrigin: 'center center',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            paddingTop: '20px',
                                            pointerEvents: 'none'
                                        }}
                                    >
                                        {/* 反向旋轉文字，讓文字永遠朝外 */}
                                        <div style={{
                                            transform: `rotate(180deg)`, // 調整文字方向
                                            textAlign: 'center',
                                            color: TEXT_COLORS[i],
                                            fontWeight: 'bold',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '4px'
                                        }}>
                                            <span style={{ fontSize: '24px' }}>{event.icon}</span>
                                            <span style={{ fontSize: '13px' }}>{event.text}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* 輪盤中央的按鈕 (轉動按鈕) */}
                        <button
                            onClick={spin}
                            disabled={spinning || !!currentEvent}
                            style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: spinning ? '#ccc' : '#333',
                                color: '#fff',
                                border: '4px solid #fff',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                cursor: spinning || !!currentEvent ? 'not-allowed' : 'pointer',
                                zIndex: 5,
                                boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
                                transition: 'background 0.3s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                lineHeight: 1.2
                            }}
                        >
                            {spinning ? '轉動中' : (currentEvent ? '已抽出' : '點擊\n旋轉')}
                        </button>
                    </div>

                    {/* 抽出的事件結果與派兵選擇 */}
                    {currentEvent && (
                        <div style={{
                            border: '2px solid #ffb300',
                            borderRadius: 12,
                            padding: 20,
                            background: '#fffde7',
                            width: '100%',
                            maxWidth: 400,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}>
                            <div style={{ fontSize: 13, color: '#f57c00', fontWeight: 'bold', marginBottom: 8 }}>
                                抽中事件！
                            </div>
                            <div style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
                                {currentEvent.icon} {currentEvent.text}
                            </div>
                            <p style={{ margin: '0 0 12px', fontWeight: 'bold' }}>
                                派誰去處理？
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                {team.map((animal) => (
                                    <button
                                        key={animal}
                                        onClick={() => handleAssign(animal)}
                                        style={{
                                            padding: '10px 16px',
                                            fontSize: '15px',
                                            borderRadius: '8px',
                                            border: '1px solid #ccc',
                                            background: '#fff',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            color: '#333'
                                        }}
                                    >
                                        {ANIMAL_META[animal].name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* 紀錄 */}
            {history.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                    <h4 style={{ margin: '0 0 8px' }}>你的應對紀錄</h4>
                    <ul style={{ paddingLeft: 20 }}>
                        {history.map((h, i) => {
                            const ev = EVENTS.find((e) => e.id === h.eventId)
                            return (
                                <li key={i} style={{ marginBottom: 4, fontSize: '15px' }}>
                                    第 {i + 1} 輪：{ev?.icon} {ev?.text} → 派 <strong>{ANIMAL_META[h.animal].name}</strong> 處理
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}

            <button
                disabled={!finished}
                onClick={() => onNext({ events: history })}
                style={{ padding: '12px 24px', fontSize: '16px', fontWeight: 'bold' }}
            >
                下一步
            </button>
            {!finished && (
                <span style={{ fontSize: 13, color: '#999', marginLeft: 12 }}>
                    （完成 {ROUNDS} 輪才能繼續）
                </span>
            )}
        </div>
    )
}