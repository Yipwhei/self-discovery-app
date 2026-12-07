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
    const [selectedAnimal, setSelectedAnimal] = useState<AnimalKey | null>(null)

    // 點動物：選取／取消選取
    const handlePickAnimal = (animal: AnimalKey) => {
        setSelectedAnimal((prev) => (prev === animal ? null : animal))
    }

    // 點區域：若有選取動物，就放置；若該動物已在別區，會自動搬移
    const handlePickZone = (zone: ZoneKey) => {
        if (!selectedAnimal) return
        setPlacement((prev) => ({ ...prev, [selectedAnimal]: zone }))
        setSelectedAnimal(null) // 放好後取消選取，避免誤放
    }

    // 從區域移除動物
    const handleRemove = (animal: AnimalKey) => {
        setPlacement((prev) => {
            const next = { ...prev }
            delete next[animal]
            return next
        })
    }

    // 切換雙色標記（再點一次同色 = 取消）
    const toggleMark = (animal: AnimalKey, mark: SelfMark) => {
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
            <p>
                先點一隻動物，再點一個區域，把牠放到你覺得最適合負責的地方。
                每隻動物還可以標記「現在的我（藍）」或「想成為（橘）」。
            </p>

            {/* 動物清單 */}
            <div style={{ marginBottom: 20 }}>
                <h4 style={{ margin: '0 0 8px' }}>動物（點選後再點區域）</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {ANIMALS.map((animal) => {
                        const meta = ANIMAL_META[animal]
                        const placedZone = placement[animal]
                        const mark = selfMark[animal]
                        const isSelected = selectedAnimal === animal

                        return (
                            <div
                                key={animal}
                                onClick={() => handlePickAnimal(animal)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: 8,
                                    border: `2px solid ${isSelected ? '#333' : '#ddd'}`,
                                    background: isSelected ? '#fff8e1' : '#fff',
                                    cursor: 'pointer',
                                    minWidth: 140,
                                }}
                            >
                                <div style={{ fontWeight: 'bold' }}>
                                    {meta.name}
                                    {placedZone && (
                                        <span style={{ fontSize: 12, color: '#666', marginLeft: 6 }}>
                                            → {ZONES.find((z) => z.key === placedZone)?.name}
                                        </span>
                                    )}
                                </div>

                                {/* 雙色 toggle */}
                                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                                    {(['now', 'want'] as SelfMark[]).map((m) => {
                                        const active = mark === m
                                        return (
                                            <button
                                                key={m}
                                                onClick={(e) => {
                                                    e.stopPropagation() // 不要觸發選取動物
                                                    toggleMark(animal, m)
                                                }}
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
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            handleRemove(animal)
                                        }}
                                        style={{ fontSize: 11, marginTop: 4 }}
                                    >
                                        移除
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* 地圖區域 */}
            <div>
                <h4 style={{ margin: '0 0 8px' }}>
                    島嶼區域 {selectedAnimal && `（已選 ${ANIMAL_META[selectedAnimal].name}，請點區域）`}
                </h4>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: 10,
                }}>
                    {ZONES.map((zone) => {
                        const animalsHere = (Object.entries(placement) as [AnimalKey, ZoneKey][])
                            .filter(([, z]) => z === zone.key)
                            .map(([a]) => a)

                        const isTarget = selectedAnimal !== null

                        return (
                            <button
                                key={zone.key}
                                onClick={() => handlePickZone(zone.key)}
                                disabled={!isTarget}
                                style={{
                                    padding: 12,
                                    minHeight: 100,
                                    borderRadius: 8,
                                    border: `2px dashed ${isTarget ? '#333' : '#ccc'}`,
                                    background: '#fafafa',
                                    cursor: isTarget ? 'pointer' : 'default',
                                    textAlign: 'left',
                                }}
                            >
                                <div style={{ fontWeight: 'bold' }}>
                                    {zone.icon} {zone.name}
                                </div>
                                <div style={{ fontSize: 12, color: '#666', marginTop: 6 }}>
                                    {animalsHere.length === 0
                                        ? '（空）'
                                        : animalsHere.map((a) => {
                                            const mark = selfMark[a]
                                            return (
                                                <span
                                                    key={a}
                                                    style={{
                                                        display: 'inline-block',
                                                        marginRight: 6,
                                                        padding: '1px 6px',
                                                        borderRadius: 4,
                                                        background: mark ? MARK_COLOR[mark] : '#e0e0e0',
                                                        color: mark ? '#fff' : '#333',
                                                    }}
                                                >
                                                    {ANIMAL_META[a].name}
                                                </span>
                                            )
                                        })}
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* 進度與下一步 */}
            <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#666' }}>
                    已放置 {placedCount} / {ANIMALS.length}
                </span>
                <button
                    disabled={!allPlaced}
                    onClick={() => onNext({ placement, selfMark })}
                    style={{ padding: '10px 20px' }}
                >
                    下一步
                </button>
                {!allPlaced && (
                    <span style={{ fontSize: 12, color: '#999' }}>
                        （五隻動物都放好才能繼續）
                    </span>
                )}
            </div>
        </div>
    )
}