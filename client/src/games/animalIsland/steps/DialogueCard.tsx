// client/src/games/animalIsland/steps/DialogueCard.tsx
import { useState } from 'react'
import { ANIMAL_META } from '../data/animals'
import type { AnimalKey, DialogueRecord, StepProps } from '../types'

type Props = StepProps<{ dialogue: DialogueRecord }> & {
    team: AnimalKey[]
}

export default function DialogueCard({ team, onNext }: Props) {
    const [drawn, setDrawn] = useState<AnimalKey | null>(null)
    const [line, setLine] = useState('')
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

    // 根據隊伍長度決定要顯示幾張卡（最多顯示 5 張）
    const cardCount = Math.min(team.length, 5)

    const handleDraw = (index: number) => {
        if (drawn) return // 已經抽過了就忽略
        setSelectedIndex(index)

        // 從隊伍中隨機抽一隻動物
        const pick = team[Math.floor(Math.random() * team.length)]
        setDrawn(pick)
        setLine(ANIMAL_META[pick].dialogue) // 預設帶入台詞，可改寫
    }

    return (
        <div>
            <h3>Step 5：動物對話卡</h3>
            <p>
                抽一張對話卡，用那隻動物的視角說一句話。
                你可以照著說，也可以改寫成自己的版本。
            </p>

            {/* 卡牌區塊 */}
            <div style={{
                display: 'flex',
                gap: '16px',
                margin: '30px 0',
                flexWrap: 'wrap',
                justifyContent: 'center',
                padding: '20px',
                background: '#f9f9f9',
                borderRadius: '12px'
            }}>
                {Array.from({ length: cardCount }).map((_, idx) => {
                    const isSelected = selectedIndex === idx;
                    const isOther = selectedIndex !== null && selectedIndex !== idx;

                    return (
                        <div
                            key={idx}
                            onClick={() => handleDraw(idx)}
                            style={{
                                width: '120px',
                                height: '170px',
                                perspective: '1000px', // 3D 透視
                                cursor: drawn ? 'default' : 'pointer',
                                opacity: isOther ? 0.3 : 1, // 沒選到的卡牌變暗
                                transform: isOther ? 'scale(0.95)' : 'scale(1)', // 沒選到的稍微縮小
                                transition: 'all 0.3s ease',
                            }}
                        >
                            <div style={{
                                width: '100%',
                                height: '100%',
                                position: 'relative',
                                transformStyle: 'preserve-3d',
                                transition: 'transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1)',
                                // 選中時翻轉 180 度
                                transform: isSelected ? 'rotateY(180deg)' : 'none',
                            }}>
                                {/* 卡牌背面（蓋牌） */}
                                <div style={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '100%',
                                    backfaceVisibility: 'hidden',
                                    background: 'linear-gradient(135deg, #9c27b0, #673ab7)',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontSize: '40px',
                                    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
                                    border: '4px solid #fff',
                                    boxSizing: 'border-box'
                                }}>
                                    💬
                                </div>

                                {/* 卡牌正面（翻開後） */}
                                <div style={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '100%',
                                    backfaceVisibility: 'hidden',
                                    background: '#f3e5f5', // 淡紫色背景
                                    borderRadius: '12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '16px',
                                    textAlign: 'center',
                                    transform: 'rotateY(180deg)',
                                    border: '2px solid #ce93d8',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                    boxSizing: 'border-box'
                                }}>
                                    {isSelected && drawn ? (
                                        <>
                                            <div style={{ fontSize: '12px', color: '#7b1fa2', marginBottom: '8px', fontWeight: 'bold' }}>
                                                對話卡
                                            </div>
                                            <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a148c', marginBottom: '12px' }}>
                                                {ANIMAL_META[drawn].name}
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#6a1b9a', fontStyle: 'italic', lineHeight: 1.4 }}>
                                                「{ANIMAL_META[drawn].dialogue}」
                                            </div>
                                        </>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* 輸入區塊 (抽牌後才顯示) */}
            {drawn && (
                <div style={{
                    border: '1px solid #ccc',
                    borderRadius: 8,
                    padding: 20,
                    background: '#fff',
                    marginBottom: 16,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <p style={{ fontWeight: 'bold', marginBottom: 12, fontSize: '16px' }}>
                        請用 <span style={{ color: '#9c27b0' }}>{ANIMAL_META[drawn].name}</span> 的視角說一句話：
                    </p>
                    <textarea
                        value={line}
                        onChange={(e) => setLine(e.target.value)}
                        rows={3}
                        style={{
                            width: '100%',
                            padding: 12,
                            fontSize: '15px',
                            borderRadius: '6px',
                            border: '1px solid #ddd',
                            resize: 'vertical'
                        }}
                    />
                </div>
            )}

            {/* 下一步按鈕 */}
            <div style={{ marginTop: 20 }}>
                <button
                    disabled={!drawn || line.trim() === ''}
                    onClick={() => drawn && onNext({ dialogue: { animal: drawn, line } })}
                    style={{
                        padding: '12px 32px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        cursor: drawn && line.trim() !== '' ? 'pointer' : 'not-allowed'
                    }}
                >
                    下一步
                </button>
            </div>
        </div>
    )
}