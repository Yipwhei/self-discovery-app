// client/src/games/EmotionThermometer.tsx
import { useState } from 'react'

export default function EmotionThermometer({ onComplete }: { onComplete: (data: any) => void }) {
    const [score, setScore] = useState(5)
    const [reason, setReason] = useState('')

    return (
        <div>
            <h3>遊戲 1：情緒溫度計</h3>
            <p>你現在的心情是幾度？（0 凍結，10 爆炸）</p>
            <input type="range" min="0" max="10" value={score} onChange={e => setScore(Number(e.target.value))} />
            <span style={{ fontSize: 24, marginLeft: 10 }}>{score} 度</span>
            <br /><br />
            <input type="text" placeholder="因為..." value={reason} onChange={e => setReason(e.target.value)} style={{ width: '100%', padding: 8 }} />
            <button onClick={() => onComplete({ score, color: score > 7 ? 'red' : 'blue', reason })} style={{ marginTop: 20, padding: 10 }}>
                下一關
            </button>
        </div>
    )
}