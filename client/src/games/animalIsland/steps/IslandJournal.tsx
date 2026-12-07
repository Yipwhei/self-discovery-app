// client/src/games/animalIsland/steps/IslandJournal.tsx
import { ANIMAL_META } from '../data/animals'
import { SCENARIOS } from '../data/scenarios'
import { EVENTS } from '../data/events'
import type { IslandState, StepProps, SelfMark, AnimalKey } from '../types'

type Props = Omit<StepProps<never>, 'onNext'> & {
    state: IslandState
    onNext: () => void
}


// 定義五個維度（對應五隻動物）
const DIMENSIONS: { key: AnimalKey; label: string }[] = [
    { key: 'lion', label: '力量與領導' },
    { key: 'monkey', label: '靈活與創意' },
    { key: 'chameleon', label: '適應與觀察' },
    { key: 'turtle', label: '穩定與耐心' },
    { key: 'owl', label: '洞察與智慧' },
]

// 輕量化雷達圖 SVG (不需安裝套件)
function RadarChart({ state }: { state: IslandState }) {
    const center = 100
    const radius = 80
    const numPoints = DIMENSIONS.length

    // 計算每個動物的分數 (基於最想同行順序)
    // 第一名 5分，第二名 4分... 以此類推
    const getScore = (animal: AnimalKey) => {
        if (!state.wantOrder) return 1
        const index = state.wantOrder.indexOf(animal)
        return index === -1 ? 1 : 5 - index
    }

    // 計算多邊形頂點
    const points = DIMENSIONS.map((dim, i) => {
        const angle = (Math.PI * 2 * i) / numPoints - Math.PI / 2
        const score = getScore(dim.key)
        const r = (score / 5) * radius
        return {
            x: center + r * Math.cos(angle),
            y: center + r * Math.sin(angle),
            labelX: center + (radius + 20) * Math.cos(angle),
            labelY: center + (radius + 20) * Math.sin(angle),
            label: dim.label
        }
    })

    const polygonPoints = points.map(p => `${p.x},${p.y}`).join(' ')

    return (
        <svg viewBox="0 0 200 200" style={{ width: '100%', maxWidth: 280, display: 'block', margin: '0 auto' }}>
            {/* 背景蜘蛛網 */}
            {[0.2, 0.4, 0.6, 0.8, 1].map((ratio, i) => {
                const webPoints = DIMENSIONS.map((_, j) => {
                    const angle = (Math.PI * 2 * j) / numPoints - Math.PI / 2
                    const r = radius * ratio
                    return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`
                }).join(' ')
                return <polygon key={i} points={webPoints} fill="none" stroke="#eee" strokeWidth="1" />
            })}

            {/* 軸線 */}
            {points.map((_, i) => (
                <line key={i} x1={center} y1={center} x2={center + radius * Math.cos((Math.PI * 2 * i) / numPoints - Math.PI / 2)} y2={center + radius * Math.sin((Math.PI * 2 * i) / numPoints - Math.PI / 2)} stroke="#eee" strokeWidth="1" />
            ))}

            {/* 資料區塊 */}
            <polygon points={polygonPoints} fill="rgba(156, 136, 255, 0.4)" stroke="rgba(103, 88, 182, 1)" strokeWidth="2" />

            {/* 標籤 */}
            {points.map((p, i) => (
                <text key={i} x={p.labelX} y={p.labelY} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#666">
                    {p.label}
                </text>
            ))}
        </svg>
    )
}

export default function IslandJournal({ state, onNext }: Props) {
    console.log('IslandJournal state:', state)
    const scenarioText = SCENARIOS.find((s) => s.id === state.scenario)?.text ?? '（未抽情境）'

    // 找出最具代表性的動物（最想同行的第一名）
    const topAnimal = state.wantOrder?.[0]
    const topAnimalName = topAnimal ? ANIMAL_META[topAnimal].name : '未知'

    // 整理現在／想要
    const nowAnimals = (Object.entries(state.selfMark ?? {}) as [string, SelfMark][])
        .filter(([, m]) => m === 'now')
        .map(([a]) => ANIMAL_META[a as keyof typeof ANIMAL_META].name)

    const wantAnimals = (Object.entries(state.selfMark ?? {}) as [string, SelfMark][])
        .filter(([, m]) => m === 'want')
        .map(([a]) => ANIMAL_META[a as keyof typeof ANIMAL_META].name)

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            {/* 標題區 */}
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '32px', fontWeight: '900', margin: '0 0 10px 0', color: '#111' }}>
                    你的專屬島嶼生存報告
                </h1>
                <p style={{ color: '#666', fontSize: '14px' }}>
                    此結果僅供自我認識參考，非心理診斷工具。
                </p>
            </div>

            {/* 雙欄卡片區 */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                gap: '20px',
                marginBottom: '40px'
            }}>
                {/* 左卡片：性格特質傾向 */}
                <div style={{
                    border: '1px solid #ddd',
                    borderRadius: '12px',
                    padding: '24px',
                    backgroundColor: '#fff'
                }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 20px 0' }}>性格特質傾向</h2>

                    <RadarChart state={state} />

                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
                            代表特質：{topAnimalName}的{ANIMAL_META[topAnimal || 'lion'].traits.join('與')}
                        </span>
                    </div>
                </div>

                {/* 右卡片：現在與想要的狀態 */}
                <div style={{
                    border: '1px solid #ddd',
                    borderRadius: '12px',
                    padding: '24px',
                    backgroundColor: '#fff'
                }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 20px 0' }}>現在與想要的我</h2>

                    {/* 用橫向進度條/卡片代替長條圖 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '200px', justifyContent: 'center' }}>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#2196f3', fontWeight: 'bold' }}>
                                <span>現在的我</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {nowAnimals.length > 0 ? nowAnimals.map(a => (
                                    <span key={a} style={{ padding: '8px 16px', background: '#e3f2fd', color: '#1976d2', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold' }}>{a}</span>
                                )) : <span style={{ color: '#999' }}>未標記</span>}
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#ff9800', fontWeight: 'bold' }}>
                                <span>想成為的我</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {wantAnimals.length > 0 ? wantAnimals.map(a => (
                                    <span key={a} style={{ padding: '8px 16px', background: '#fff3e0', color: '#f57c00', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold' }}>{a}</span>
                                )) : <span style={{ color: '#999' }}>未標記</span>}
                            </div>
                        </div>

                    </div>

                    <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                        <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
                            我的宣言：{state.reflection?.gapChoice || '尚未選擇'}
                        </span>
                    </div>
                </div>
            </div>

            {/* 下方的詳細文字紀錄（更像原本的日誌） */}
            <div style={{ backgroundColor: '#fafafa', borderRadius: '12px', padding: '24px', border: '1px solid #eee' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>📝 求生詳細紀錄</h3>

                <div style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
                    <strong>今日情境：</strong> {scenarioText}<br />
                    <strong>事件應對：</strong>
                    {state.events?.map((h, i) => {
                        const ev = EVENTS.find((e) => e.id === h.eventId)
                        return (
                            <span key={i} style={{ marginLeft: '8px' }}>
                                [{ev?.text} → 派 {ANIMAL_META[h.animal].name}]
                            </span>
                        )
                    })}
                </div>

                <div style={{ fontSize: '15px', lineHeight: '1.6', marginBottom: '16px' }}>
                    <strong>動物對話：</strong>
                    {state.dialogue ? (
                        <span style={{ fontStyle: 'italic', color: '#555' }}>
                            「{state.dialogue.line}」 —— {ANIMAL_META[state.dialogue.animal].name}
                        </span>
                    ) : '無'}
                </div>

                <div style={{ fontSize: '15px', lineHeight: '1.6', padding: '16px', background: '#fff', borderRadius: '8px', borderLeft: '4px solid #3f51b5' }}>
                    <strong>給自己的話：</strong><br />
                    {state.reflection?.text || '（未填寫）'}
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <button
                    onClick={() => onNext()}
                    style={{ padding: '12px 32px', fontSize: '16px', fontWeight: 'bold', backgroundColor: '#111', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                    完成並儲存
                </button>
            </div>
        </div>
    )
}