// client/src/games/animalIsland/data/scenarios.ts
export type Scenario = {
    id: string
    text: string
}

export const SCENARIOS: Scenario[] = [
    { id: 'storm', text: '暴風雨後物資散落' },
    { id: 'prints', text: '島上出現神秘腳印' },
    { id: 'flood', text: '河水暴漲' },
    { id: 'night', text: '夜晚傳來奇怪聲音' },
]

export function drawScenario(): Scenario {
    return SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]
}