// client/src/games/animalIsland/steps/ScenarioCard.tsx
import { useState } from 'react'
import { drawScenario, type Scenario } from '../data/scenarios'
import type { StepProps } from '../types'

type Props = StepProps<{ scenario: string }>

// 定義畫面上要顯示幾張卡牌
const CARD_COUNT = 5

export default function ScenarioCard({ onNext }: Props) {
    const [card, setCard] = useState<Scenario | null>(null)
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

    const handleDraw = (index: number) => {
        if (card) return // 如果已經抽過了就忽略
        setSelectedIndex(index)
        setCard(drawScenario()) // 隨機抽一張情境
    }

    return (
        <div>
            <h3>Step 1：登島抽情境卡</h3>
            <p>暴風雨過後，你漂流到一座荒島。從下方隨機選擇一張卡片，看看這次島上發生什麼事。</p>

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
                {Array.from({ length: CARD_COUNT }).map((_, idx) => {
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
                                cursor: card ? 'default' : 'pointer',
                                opacity: isOther ? 0.4 : 1, // 沒選到的卡牌變暗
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
                                    background: 'linear-gradient(135deg, #4CAF50, #2E7D32)',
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
                                    🎴
                                </div>

                                {/* 卡牌正面（翻開後） */}
                                <div style={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '100%',
                                    backfaceVisibility: 'hidden',
                                    background: '#fff',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '16px',
                                    textAlign: 'center',
                                    transform: 'rotateY(180deg)',
                                    border: '2px solid #ccc',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                    boxSizing: 'border-box'
                                }}>
                                    {isSelected && card ? (
                                        <>
                                            <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>情境卡</div>
                                            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>{card.text}</div>
                                        </>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* 下一步按鈕 */}
            <div style={{ textAlign: 'center' }}>
                <button
                    disabled={!card}
                    onClick={() => card && onNext({ scenario: card.id })}
                    style={{
                        padding: '12px 32px',
                        marginTop: 12,
                        fontSize: '16px',
                        fontWeight: 'bold',
                        cursor: card ? 'pointer' : 'not-allowed'
                    }}
                >
                    開始求生
                </button>
            </div>
        </div>
    )
}