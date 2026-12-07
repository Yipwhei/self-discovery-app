// client/src/games/animalIsland/steps/ReflectionStep.tsx
import { useState } from 'react'
import { ANIMAL_META } from '../data/animals'
import type { AnimalKey, IslandState, ReflectionData, StepProps } from '../types'

type Props = StepProps<{ reflection: ReflectionData }> & {
    state: IslandState
}

const GAP_OPTIONS = [
    '我想先靠近「想成為」的那一隻',
    '我想先接納「現在的我」',
    '我還沒想清楚，想再觀察一下',
]

export default function ReflectionStep({ state, onNext }: Props) {
    const [text, setText] = useState(state.reflection?.text ?? '')
    const [gapChoice, setGapChoice] = useState(state.reflection?.gapChoice ?? '')

    const nowAnimals = (Object.entries(state.selfMark ?? {}) as [AnimalKey, string][])
        .filter(([, m]) => m === 'now')
        .map(([a]) => a)
    const wantAnimals = (Object.entries(state.selfMark ?? {}) as [AnimalKey, string][])
        .filter(([, m]) => m === 'want')
        .map(([a]) => a)

    const hasMark = nowAnimals.length > 0 || wantAnimals.length > 0

    return (
        <div>
            <h3>Step 6：停下來想一想</h3>
            <p>遊戲快結束了。在你寫下日誌之前，先看看你剛剛留下的標記。</p>

            {/* 現在／想要 對照 */}
            <div style={{
                border: '1px solid #ddd',
                borderRadius: 8,
                padding: 16,
                marginBottom: 16,
                background: '#fafafa',
            }}>
                {hasMark ? (
                    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: 12, color: '#2196f3', fontWeight: 'bold' }}>
                                現在的我
                            </div>
                            <div>
                                {nowAnimals.length > 0
                                    ? nowAnimals.map((a) => ANIMAL_META[a].name).join('、')
                                    : '（未標記）'}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 12, color: '#ff9800', fontWeight: 'bold' }}>
                                想成為
                            </div>
                            <div>
                                {wantAnimals.length > 0
                                    ? wantAnimals.map((a) => ANIMAL_META[a].name).join('、')
                                    : '（未標記）'}
                            </div>
                        </div>
                    </div>
                ) : (
                    <p style={{ margin: 0, color: '#888' }}>
                        你剛剛沒有做「現在／想要」的標記，沒關係，還是可以想想看。
                    </p>
                )}
            </div>

            {/* 引導提問 1 */}
            <p style={{ fontWeight: 'bold' }}>
                1. 你選的動物，像你現在的狀態嗎？還是你想要的狀態？
            </p>
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                placeholder="寫下你的發現…"
                style={{ width: '100%', padding: 8, marginBottom: 16 }}
            />

            {/* 引導提問 2 */}
            <p style={{ fontWeight: 'bold' }}>
                2. 如果「現在」和「想要」之間有差距，你想先靠近哪一邊？
            </p>
            <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
                {GAP_OPTIONS.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => setGapChoice(opt)}
                        style={{
                            padding: '10px 12px',
                            textAlign: 'left',
                            borderRadius: 6,
                            border: `2px solid ${gapChoice === opt ? '#333' : '#ddd'}`,
                            background: gapChoice === opt ? '#fff8e1' : '#fff',
                            cursor: 'pointer',
                        }}
                    >
                        {opt}
                    </button>
                ))}
            </div>

            <button
                disabled={text.trim() === '' || gapChoice === ''}
                onClick={() => onNext({ reflection: { text, gapChoice } })}
                style={{ padding: '10px 20px' }}
            >
                產生島嶼日誌
            </button>
            {(text.trim() === '' || gapChoice === '') && (
                <span style={{ fontSize: 12, color: '#999', marginLeft: 12 }}>
                    （兩個問題都回答才能繼續）
                </span>
            )}
        </div>
    )
}