// client/src/games/animalIsland/data/events.ts
export type IslandEvent = {
    id: string
    text: string
    icon: string
}

export const EVENTS: IslandEvent[] = [
    { id: 'water', text: '缺水', icon: '💧' },
    { id: 'lost', text: '迷路', icon: '🧭' },
    { id: 'fruit', text: '發現果實', icon: '🍎' },
    { id: 'rain', text: '暴雨', icon: '🌧️' },
    { id: 'hurt', text: '動物受傷', icon: '🩹' },
]

export function drawEvent(exclude: string[] = []): IslandEvent {
    const pool = EVENTS.filter((e) => !exclude.includes(e.id))
    const list = pool.length > 0 ? pool : EVENTS
    return list[Math.floor(Math.random() * list.length)]
}