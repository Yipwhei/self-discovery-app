// client/src/games/animalIsland/steps/SortingStep.tsx
import { useState, useRef } from 'react'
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
    // 記錄正在拖拽的項目與經過的項目
    const dragItem = useRef<number | null>(null)
    const dragOverItem = useRef<number | null>(null)
    // 用於控制拖拽時的 UI 狀態
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null)

    const handleDragStart = (e: React.DragEvent, index: number) => {
        dragItem.current = index
        setDraggingIndex(index)
        // Firefox 必須設定 setData 才能正常拖拽
        e.dataTransfer.setData('text/plain', index.toString())
        e.dataTransfer.effectAllowed = 'move'
    }

    const handleDragEnter = (index: number) => {
        dragOverItem.current = index
    }

    const handleDragEnd = () => {
        if (dragItem.current !== null && dragOverItem.current !== null) {
            const copyListItems = [...order]
            const dragItemContent = copyListItems[dragItem.current]

            // 先移除原本位置的項目，再插入到新位置
            copyListItems.splice(dragItem.current, 1)
            copyListItems.splice(dragOverItem.current, 0, dragItemContent)

            setOrder(copyListItems)
        }
        // 重置拖拽狀態
        dragItem.current = null
        dragOverItem.current = null
        setDraggingIndex(null)
    }

    return (
        <div style={{ flex: 1, minWidth: 240 }}>
            <h4>{title}</h4>
            <p style={{ fontSize: 12, color: '#666', marginBottom: '12px' }}>{hint}</p>
            <ul style={{ listStyle: 'none', padding: 0 }}>
                {order.map((animal, index) => (
                    <li
                        key={animal}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => e.preventDefault()} // 必須阻止預設行為，才能觸發 drop
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 16px',
                            margin: '8px 0',
                            background: draggingIndex === index ? '#e0e0e0' : '#f5f5f5',
                            borderRadius: 6,
                            cursor: 'grab', // 提示使用者可以抓取
                            opacity: draggingIndex === index ? 0.5 : 1, // 拖拽時變半透明
                            border: draggingIndex === index ? '1px dashed #999' : '1px solid transparent',
                            transition: 'background 0.2s, opacity 0.2s',
                            userSelect: 'none', // 防止拖拽時選取到文字
                        }}
                    >
                        <span style={{ pointerEvents: 'none' }}>
                            {index + 1}. {ANIMAL_META[animal].name}
                        </span>
                        {/* 加上漢堡選單圖示，暗示使用者可拖拽 */}
                        <span style={{ color: '#aaa', fontSize: '18px', pointerEvents: 'none' }}>
                            ⋮⋮
                        </span>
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
            <p style={{ fontSize: 13, color: '#007bff', fontWeight: 'bold', marginBottom: '20px' }}>
                💡 提示：按住動物卡片並上下拖曳，即可調整順序。
            </p>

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
                style={{
                    padding: '12px 24px',
                    marginTop: 24,
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                }}
            >
                下一步
            </button>
        </div>
    )
}