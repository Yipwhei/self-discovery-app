// client/src/games/animalIsland/steps/MapPlacement.tsx
import { useState } from 'react'
import { ANIMALS, ANIMAL_META } from '../data/animals'
import { ZONES } from '../data/zones'
import type { AnimalKey, ZoneKey, SelfMark, StepProps } from '../types'

type Props = StepProps<{
    placement: Partial<Record<AnimalKey, ZoneKey>>
    selfMark: Partial<Record<AnimalKey, SelfMark>>
}>

const MARK_COLOR: Record<SelfMark, string> = {
    now: '#2196f3',   // 藍
    want: '#ff9800',  // 橘
}

const MARK_LABEL: Record<SelfMark, string> = {
    now: '現在的我',
    want: '想成為',
}

export default function MapPlacement({ onNext }: Props) {
    const [placement, setPlacement] = useState<Partial<Record<AnimalKey, ZoneKey>>>({})
    const [selfMark, setSelfMark] = useState<Partial<Record<AnimalKey, SelfMark>>>({})

    // 用於追蹤拖曳狀態
    const [draggingAnimal, setDraggingAnimal] = useState<AnimalKey | null>(null)
    // 用於追蹤目前滑鼠停留在哪個區域（用於顯示高亮）
    const [dragOverZone, setDragOverZone] = useState<ZoneKey | null>(null)

    // --- 拖曳事件處理 ---
    const handleDragStart = (e: React.DragEvent, animal: AnimalKey) => {
        setDraggingAnimal(animal)
        e.dataTransfer.effectAllowed = 'move'
        // 解決 Firefox 必須 setData 才能拖曳的問題
        e.dataTransfer.setData('text/plain', animal)
    }

    const handleDragOver = (e: React.DragEvent, zone: ZoneKey) => {
        e.preventDefault() // 必須阻止預設行為，才能觸發 drop
        if (draggingAnimal) {
            setDragOverZone(zone)
        }
    }

    const handleDragLeave = (e: React.DragEvent) => {
        // 避免拖曳經過子元素時觸發 leave，導致高亮閃爍
        e.preventDefault()
        setDragOverZone(null)
    }

    const handleDrop = (e: React.DragEvent, zone: ZoneKey) => {
        e.preventDefault()
        if (draggingAnimal) {
            setPlacement((prev) => ({ ...prev, [draggingAnimal]: zone }))
        }
        setDraggingAnimal(null)
        setDragOverZone(null)
    }

    const handleDragEnd = () => {
        setDraggingAnimal(null)
        setDragOverZone(null)
    }

    // --- 標記與移除 ---
    const handleRemove = (e: React.MouseEvent, animal: AnimalKey) => {
        e.stopPropagation()
        setPlacement((prev) => {
            const next = { ...prev }
            delete next[animal]
            return next
        })
    }

    const toggleMark = (e: React.MouseEvent, animal: AnimalKey, mark: SelfMark) => {
        e.stopPropagation() // 避免觸發外層事件
        setSelfMark((prev) => {
            const next = { ...prev }
            if (next[animal] === mark) {
                delete next[animal]
            } else {
                next[animal] = mark
            }
            return next
        })
    }

    const placedCount = Object.keys(placement).length
    const allPlaced = placedCount === ANIMALS.length

    return (
        <div>
            <h3>Step 3：地圖配置與雙色標記</h3>
            <p style={{ color: '#007bff', fontWeight: 'bold' }}>
                💡 提示：按住動物卡片，直接拖曳到下方的島嶼區域放開即可！
            </p>
            <p>
                每隻動物還可以標記「現在的我（藍）」或「想成為（橘）」，放上地圖後會顯示對應顏色。
            </p>

            {/* 動物清單 (拖曳來源) */}
            <div style={{ marginBottom: 30 }}>
                <h4 style={{ margin: '0 0 12px' }}>動物隊伍</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {ANIMALS.map((animal) => {
                        const meta = ANIMAL_META[animal]
                        const placedZone = placement[animal]
                        const mark = selfMark[animal]
                        const isDragging = draggingAnimal === animal

                        return (
                            <div
                                key={animal}
                                draggable
                                onDragStart={(e) => handleDragStart(e, animal)}
                                onDragEnd={handleDragEnd}
                                style={{
                                    padding: '10px 14px',
                                    borderRadius: 8,
                                    border: `2px solid ${placedZone ? '#4caf50' : '#ddd'}`,
                                    background: placedZone ? '#f1f8e9' : '#fff',
                                    cursor: 'grab',
                                    opacity: isDragging ? 0.5 : 1,
                                    minWidth: 140,
                                    transition: 'all 0.2s',
                                    userSelect: 'none'
                                }}
                            >
                                <div style={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>{meta.name}</span>
                                    <span style={{ color: '#aaa', fontSize: '12px' }}>⋮⋮</span>
                                </div>

                                {/* 雙色 toggle */}
                                <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                                    {(['now', 'want'] as SelfMark[]).map((m) => {
                                        const active = mark === m
                                        return (
                                            <button
                                                key={m}
                                                onClick={(e) => toggleMark(e, animal, m)}
                                                style={{
                                                    fontSize: 11,
                                                    padding: '2px 6px',
                                                    borderRadius: 4,
                                                    border: `1px solid ${MARK_COLOR[m]}`,
                                                    background: active ? MARK_COLOR[m] : '#fff',
                                                    color: active ? '#fff' : MARK_COLOR[m],
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {MARK_LABEL[m]}
                                            </button>
                                        )
                                    })}
                                </div>

                                {placedZone && (
                                    <div style={{ marginTop: 8, fontSize: 12, color: '#666', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span>已放置</span>
                                        <button
                                            onClick={(e) => handleRemove(e, animal)}
                                            style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                                        >
                                            移除
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* 地圖區域 (拖曳終點) */}
            <div>
                <h4 style={{ margin: '0 0 12px' }}>島嶼區域 (拖曳至此)</h4>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: 12,
                }}>
                    {ZONES.map((zone) => {
                        const animalsHere = (Object.entries(placement) as [AnimalKey, ZoneKey][])
                            .filter(([, z]) => z === zone.key)
                            .map(([a]) => a)

                        const isOver = dragOverZone === zone.key

                        return (
                            <div
                                key={zone.key}
                                onDragOver={(e) => handleDragOver(e, zone.key)}
                                onDragLeave={handleDragLeave}
                                onDrop={(e) => handleDrop(e, zone.key)}
                                style={{
                                    padding: 16,
                                    minHeight: 120,
                                    borderRadius: 8,
                                    // 拖曳經過時高亮
                                    border: `2px dashed ${isOver ? '#2196f3' : '#ccc'}`,
                                    background: isOver ? '#e3f2fd' : '#fafafa',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <div style={{ fontWeight: 'bold', marginBottom: 12, color: isOver ? '#1976d2' : '#333' }}>
                                    {zone.icon} {zone.name}
                                </div>
                                <div style={{ fontSize: 12, color: '#666', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {animalsHere.length === 0 && !isOver ? (
                                        <span style={{ color: '#aaa' }}>（空）</span>
                                    ) : (
                                        animalsHere.map((a) => {
                                            const mark = selfMark[a]
                                            return (
                                                <span
                                                    key={a}
                                                    style={{
                                                        padding: '4px 8px',
                                                        borderRadius: 4,
                                                        background: mark ? MARK_COLOR[mark] : '#e0e0e0',
                                                        color: mark ? '#fff' : '#333',
                                                        fontWeight: 'bold',
                                                    }}
                                                >
                                                    {ANIMAL_META[a].name}
                                                </span>
                                            )
                                        })
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* 進度與下一步 */}
            <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 14, color: allPlaced ? '#4caf50' : '#666', fontWeight: 'bold' }}>
                    已放置 {placedCount} / {ANIMALS.length}
                </span>
                <button
                    disabled={!allPlaced}
                    onClick={() => onNext({ placement, selfMark })}
                    style={{
                        padding: '10px 24px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        cursor: allPlaced ? 'pointer' : 'not-allowed',
                    }}
                >
                    下一步
                </button>
            </div>
        </div>
    )
}