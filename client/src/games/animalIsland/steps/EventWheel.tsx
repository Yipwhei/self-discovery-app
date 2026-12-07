// client/src/games/animalIsland/steps/EventWheel.tsx
import { useState } from 'react'
import { ANIMAL_META } from '../data/animals'
import { EVENTS, drawEvent, type IslandEvent } from '../data/events'
import type { AnimalKey, EventResponse, StepProps } from '../types'

type Props = StepProps<{ events: EventResponse[] }> & {
    team: AnimalKey[]        // 從 SortingStep 的 wantOrder 來
}

const ROUNDS = 2

export default function EventWheel({ team, onNext }: Props) {
    const [currentEvent, setCurrentEvent] = useState<IslandEvent | null>(null)
    const [history, setHistory] = useState<EventResponse[]>([])
    const [spinning, setSpinning] = useState(false)

    const round = history.length
    const finished = round >= ROUNDS

    const spin = () => {
        if (spinning || finished) return
        setSpinning(true)
        // 簡單的「轉一下」動畫感：延遲 600ms 再出結果
        setTimeout(() => {
            const usedIds = history.map((h) => h.eventId)
            setCurrentEvent(drawEvent(usedIds))
            setSpinning(false)
        }, 600)
    }

    const handleAssign = (animal: AnimalKey) => {
        if (!currentEvent) return
        const next = [...history, { eventId: currentEvent.id, animal }]
        setHistory(next)
        setCurrentEvent(null)
    }

    return (
        <div>
            <h3>Step 4：島嶼事件輪盤</h3>
            <p>
                島上發生事件了！轉一次輪盤，然後從你的求生隊伍中派一隻動物去處理。
                事件不評分，只記錄你的隊伍如何應對。
            </p>

            {/* 進度 */}
            <div style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>
                第 {Math.min(round + 1, ROUNDS)} / {ROUNDS} 輪
            </div>

            {/* 輪盤區 */}
            {!finished && (
                <div style={{ marginBottom: 20 }}>
                    {!currentEvent ? (
                        <button
                            onClick={spin}
                            disabled={spinning}
                            style={{ padding: '12px 24px', fontSize: 16 }}
                        >
                            {spinning ? '轉動中…' : round === 0 ? '轉動事件輪盤' : '再轉一次'}
                        </button>
                    ) : (
                        <div style={{
                            border: '1px solid #ccc',
                            borderRadius: 8,
                            padding: 20,
                            background: '#fff8e1',
                        }}>
                            <div style={{ fontSize: 12, color: '#888' }}>事件卡</div>
                            <div style={{ fontSize: 22, fontWeight: 'bold' }}>
                                {currentEvent.icon} {currentEvent.text}
                            </div>
                            <p style={{ margin: '12px 0 8px', fontWeight: 'bold' }}>
                                派誰去處理？
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {team.map((animal) => (
                                    <button
                                        key={animal}
                                        onClick={() => handleAssign(animal)}
                                        style={{ padding: '8px 14px' }}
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
                                <li key={i} style={{ marginBottom: 4 }}>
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
                style={{ padding: '10px 20px' }}
            >
                下一步
            </button>
            {!finished && (
                <span style={{ fontSize: 12, color: '#999', marginLeft: 12 }}>
                    （完成 {ROUNDS} 輪才能繼續）
                </span>
            )}
        </div>
    )
}