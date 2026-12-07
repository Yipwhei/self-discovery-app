// client/src/games/animalIsland/data/zones.ts
import type { ZoneKey } from '../types'

export const ZONES: { key: ZoneKey; name: string; icon: string }[] = [
    { key: 'beach', name: '海灘', icon: '🏖️' },
    { key: 'jungle', name: '叢林', icon: '🌴' },
    { key: 'mountain', name: '高山', icon: '⛰️' },
    { key: 'cave', name: '洞穴', icon: '🕳️' },
    { key: 'river', name: '河川', icon: '🏞️' },
]