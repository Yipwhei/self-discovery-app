// client/src/games/registry.ts
import AnimalIsland from './animalIsland/AnimalIsland'
import MindEscape from './mindEscape/MindEscape'

export const GAME_META = {
    animal: { title: '動物島求生', desc: '選出你最想一起生存的動物', component: AnimalIsland, apiType: 'animalIsland' },
    mindEscape: { title: '心理狀態密室逃脫', desc: '走過十個情境，看看自己的選擇地圖', component: MindEscape, apiType: 'mindEscape' },
} as const

export type GameKey = keyof typeof GAME_META
export const GAME_KEYS = Object.keys(GAME_META) as GameKey[]
