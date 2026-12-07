// client/src/games/animalIsland/AnimalIsland.tsx
import { useState } from 'react'
import ScenarioCard from './steps/ScenarioCard'
import SortingStep from './steps/SortingStep'
import MapPlacement from './steps/MapPlacement'
import EventWheel from './steps/EventWheel'
import DialogueCard from './steps/DialogueCard'
import ReflectionStep from './steps/ReflectionStep'
import IslandJournal from './steps/IslandJournal'
import type { IslandState } from './types'
import { ANIMAL_META } from './data/animals' // ✅ 引入動物資料

const STEPS = [
    'scenario',
    'sorting',
    'map',
    'event',
    'dialogue',
    'reflection',
    'journal',
] as const
type StepKey = (typeof STEPS)[number]

export default function AnimalIsland({ onComplete }: { onComplete: (data: any) => void }) {
    const [stepIndex, setStepIndex] = useState(0)
    const [state, setState] = useState<IslandState>({})

    const current: StepKey = STEPS[stepIndex]

    const goNext = (patch: Partial<IslandState>) => {
        const nextState = { ...state, ...patch }
        setState(nextState)

        if (stepIndex === STEPS.length - 1) {
            // ✅ 計算圖表數據
            const wantOrder = nextState.wantOrder || []
            const DIMENSION_MAP = [
                { key: 'lion', label: '力量' },
                { key: 'chameleon', label: '適應力' },
                { key: 'turtle', label: '安全感' },
                { key: 'monkey', label: '好奇心' },
                { key: 'owl', label: '思考力' }
            ]

            // 第一名 100 分，第二名 80 分，以此類推，沒選到的給 20 分
            const radarData = DIMENSION_MAP.map(dim => {
                const index = wantOrder.indexOf(dim.key as any)
                const score = index === -1 ? 20 : Math.max(20, 100 - index * 20)
                return { subject: dim.label, A: score, fullMark: 100 }
            })

            // 動物島沒有實際情緒測驗，給予預設值以利圖表顯示
            const barData = [
                { name: '情緒溫度', value: 65 },
                { name: '壓力指數', value: 35 }
            ]

            const topAnimal = wantOrder[0]
            const topTraits = topAnimal ? ANIMAL_META[topAnimal].traits : ['未知']
            const summaryText = `你的主要特質是「${topTraits.join('、')}」。`

            onComplete({
                scenario: nextState.scenario,
                wantOrder: nextState.wantOrder,
                avoidOrder: nextState.avoidOrder,
                placement: nextState.placement,
                selfMark: nextState.selfMark,
                events: nextState.events,
                dialogue: nextState.dialogue,
                reflection: nextState.reflection,
                // ✅ 將圖表數據一併傳給後端
                radarData,
                barData,
                emotionScore: 65,
                summaryText
            })
        } else {
            setStepIndex(stepIndex + 1)
        }
    }

    const goBack = () => setStepIndex(Math.max(0, stepIndex - 1))
    const team = state.wantOrder ?? []

    return (
        <div>
            <div style={{ fontSize: 12, color: '#888' }}>
                動物島求生：{stepIndex + 1} / {STEPS.length}
            </div>
            <hr />

            {current === 'scenario' && <ScenarioCard onNext={(d) => goNext(d)} />}
            {current === 'sorting' && <SortingStep onNext={(d) => goNext(d)} />}
            {current === 'map' && <MapPlacement onNext={(d) => goNext(d)} />}
            {current === 'event' && <EventWheel team={team} onNext={(d) => goNext(d)} />}
            {current === 'dialogue' && <DialogueCard team={team} onNext={(d) => goNext(d)} />}
            {current === 'reflection' && (
                <ReflectionStep state={state} onNext={(d) => goNext(d)} />
            )}
            {current === 'journal' && <IslandJournal state={state} onNext={() => goNext({})} />}

            {stepIndex > 0 && (
                <button onClick={goBack} style={{ marginTop: 16 }}>
                    ← 上一步
                </button>
            )}
        </div>
    )
}