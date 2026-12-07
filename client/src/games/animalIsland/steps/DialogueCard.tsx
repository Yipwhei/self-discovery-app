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

    const draw = () => {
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

            {!drawn ? (
                <button onClick={draw} style={{ padding: '12px 24px' }}>
                    抽一張對話卡
                </button>
            ) : (
                <div style={{
                    border: '1px solid #ccc',
                    borderRadius: 8,
                    padding: 20,
                    background: '#f3e5f5',
                    marginBottom: 16,
                }}>
                    <div style={{ fontSize: 12, color: '#888' }}>對話卡</div>
                    <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                        {ANIMAL_META[drawn].name}
                    </div>
                    <div style={{ fontStyle: 'italic', marginBottom: 12 }}>
                        「{ANIMAL_META[drawn].dialogue}」
                    </div>

                    <p style={{ fontWeight: 'bold', marginBottom: 6 }}>
                        用 {ANIMAL_META[drawn].name} 的視角說一句話：
                    </p>
                    <textarea
                        value={line}
                        onChange={(e) => setLine(e.target.value)}
                        rows={3}
                        style={{ width: '100%', padding: 8 }}
                    />
                </div>
            )}

            <button
                disabled={!drawn || line.trim() === ''}
                onClick={() => drawn && onNext({ dialogue: { animal: drawn, line } })}
                style={{ padding: '10px 20px' }}
            >
                下一步
            </button>
        </div>
    )
}