// client/src/games/ThoughtDetective.tsx
import { useState } from 'react'

export default function ThoughtDetective({ onComplete }: { onComplete: (data: any) => void }) {
    const [thought, setThought] = useState('')
    const [category, setCategory] = useState<'FACT' | 'GUESS' | 'JUDGMENT'>('GUESS')

    return (
        <div>
            <h3>遊戲 2：念頭偵探</h3>
            <p>情境：朋友已讀不回。你腦中第一個念頭是什麼？</p>
            <input type="text" value={thought} onChange={e => setThought(e.target.value)} style={{ width: '100%', padding: 8 }} />
            <p>這是事實、猜想，還是評價？</p>
            <select value={category} onChange={e => setCategory(e.target.value as any)}>
                <option value="FACT">事實</option>
                <option value="GUESS">猜想</option>
                <option value="JUDGMENT">評價</option>
            </select>
            <br /><br />
            <button onClick={() => onComplete({ thought, category })} style={{ padding: 10 }}>下一關</button>
        </div>
    )
}