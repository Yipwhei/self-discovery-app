// client/src/games/ElevatorButtons.tsx
import { useState } from 'react'

const BUTTONS = ['後悔', '期待', '逃避', '平靜', '憤怒', '空白']

export default function ElevatorButtons({ onComplete }: { onComplete: (data: any) => void }) {
    const [choice, setChoice] = useState('')

    return (
        <div>
            <h3>遊戲 4：電梯按鈕</h3>
            <p>走進電梯，你現在最想按下哪一個按鈕？</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, maxWidth: 300 }}>
                {BUTTONS.map(btn => (
                    <button
                        key={btn}
                        onClick={() => setChoice(btn)}
                        style={{ padding: 15, background: choice === btn ? '#4CAF50' : '#eee', color: choice === btn ? 'white' : 'black' }}
                    >
                        {btn}
                    </button>
                ))}
            </div>
            <button onClick={() => onComplete({ choice })} disabled={!choice} style={{ padding: 10, marginTop: 20 }}>
                完成測驗
            </button>
        </div>
    )
}