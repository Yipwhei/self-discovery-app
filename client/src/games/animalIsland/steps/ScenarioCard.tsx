// client/src/games/animalIsland/steps/ScenarioCard.tsx
import { useState } from 'react'
import { drawScenario, type Scenario } from '../data/scenarios'
import type { StepProps } from '../types'

type Props = StepProps<{ scenario: string }>

export default function ScenarioCard({ onNext }: Props) {
    const [card, setCard] = useState<Scenario | null>(null)

    return (
        <div>
            <h3>Step 1：登島抽情境卡</h3>
            <p>暴風雨過後，你漂流到一座荒島。先抽一張情境卡，看看這次島上發生什麼事。</p>

            {!card ? (
                <button onClick={() => setCard(drawScenario())} style={{ padding: 12 }}>
                    抽一張情境卡
                </button>
            ) : (
                <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: 20, margin: '16px 0' }}>
                    <div style={{ fontSize: 12, color: '#888' }}>情境卡</div>
                    <div style={{ fontSize: 20, fontWeight: 'bold' }}>{card.text}</div>
                </div>
            )}

            <button
                disabled={!card}
                onClick={() => card && onNext({ scenario: card.id })}
                style={{ padding: 12, marginTop: 12 }}
            >
                開始求生
            </button>
        </div>
    )
}