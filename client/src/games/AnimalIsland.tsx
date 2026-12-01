// client/src/games/AnimalIsland.tsx
import { useState } from 'react'

const ANIMALS = ['lion', 'turtle', 'chameleon', 'monkey', 'owl']
const NAMES: Record<string, string> = { lion: '獅子', turtle: '烏龜', chameleon: '變色龍', monkey: '猴子', owl: '貓頭鷹' }

export default function AnimalIsland({ onComplete }: { onComplete: (data: any) => void }) {
    const [order, setOrder] = useState<string[]>(ANIMALS)

    const moveUp = (index: number) => {
        if (index === 0) return
        const newOrder = [...order]
            ;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
        setOrder(newOrder)
    }

    return (
        <div>
            <h3>遊戲 3：動物島求生</h3>
            <p>請排出你最想一起生存的動物順序（最上面是最想）：</p>
            <ul>
                {order.map((animal, index) => (
                    <li key={animal} style={{ margin: '5px 0' }}>
                        {NAMES[animal]}
                        {index > 0 && <button onClick={() => moveUp(index)} style={{ marginLeft: 10 }}>往上</button>}
                    </li>
                ))}
            </ul>
            <button onClick={() => onComplete({ order })} style={{ padding: 10, marginTop: 10 }}>下一關</button>
        </div>
    )
}