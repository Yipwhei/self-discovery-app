// client/src/games/animalIsland/steps/SortingStep.tsx
import { useState } from 'react'
import { ANIMALS, ANIMAL_META } from '../data/animals'
import type { AnimalKey, StepProps } from '../types'

type Props = StepProps<{ wantOrder: AnimalKey[]; avoidOrder: AnimalKey[] }>

function SortList({
    title,
    hint,
    order,
    setOrder,
}: {
    title: string
    hint: string
    order: AnimalKey[]
    setOrder: (o: AnimalKey[]) => void
}) {
    const moveUp = (index: number) => {
        if (index === 0) return
        const next = [...order]
            ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
        setOrder(next)
    }

    return (
        <div style={{ flex: 1, minWidth: 240 }}>
            <h4>{title}</h4>
            <p style={{ fontSize: 12, color: '#666' }}>{hint}</p>
            <ul style={{ listStyle: 'none', padding: 0 }}>
                {order.map((animal, index) => (
                    <li
                        key={animal}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            margin: '6px 0',
                            background: '#f5f5f5',
                            borderRadius: 6,
                        }}
                    >
                        <span>
                            {index + 1}. {ANIMAL_META[animal].name}
                        </span>
                        {index > 0 && (
                            <button onClick={() => moveUp(index)} style={{ fontSize: 12 }}>
                                往上
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function SortingStep({ onNext }: Props) {
    const [wantOrder, setWantOrder] = useState<AnimalKey[]>([...ANIMALS])
    const [avoidOrder, setAvoidOrder] = useState<AnimalKey[]>([...ANIMALS])

    return (
        <div>
            <h3>Step 2：選出你的求生隊友</h3>
            <p>排「最想同行」與「最不想同行」兩張清單，最上面是最想／最不想。</p>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <SortList
                    title="最想一起求生"
                    hint="你信任、覺得互補的動物"
                    order={wantOrder}
                    setOrder={setWantOrder}
                />
                <SortList
                    title="最不想一起求生"
                    hint="你擔心、怕衝突的動物"
                    order={avoidOrder}
                    setOrder={setAvoidOrder}
                />
            </div>

            <button
                onClick={() => onNext({ wantOrder, avoidOrder })}
                style={{ padding: 12, marginTop: 16 }}
            >
                下一步
            </button>
        </div>
    )
}