// client/src/games/animalIsland/types.ts
export type AnimalKey = 'lion' | 'turtle' | 'chameleon' | 'monkey' | 'owl'
export type ZoneKey = 'beach' | 'jungle' | 'mountain' | 'cave' | 'river'
export type SelfMark = 'now' | 'want'

export type EventResponse = { eventId: string; animal: AnimalKey }
export type DialogueRecord = { animal: AnimalKey; line: string }

export type ReflectionData = {
    text: string                 // 反思文字
    gapChoice?: string           // 「想先靠近哪一個」的選項
}

export type IslandState = {
    scenario?: string
    wantOrder?: AnimalKey[]
    avoidOrder?: AnimalKey[]
    placement?: Partial<Record<AnimalKey, ZoneKey>>
    selfMark?: Partial<Record<AnimalKey, SelfMark>>
    events?: EventResponse[]
    dialogue?: DialogueRecord
    reflection?: ReflectionData   // ← 改成物件
}

export type StepProps<T> = {
    onNext: (data: T) => void
    onBack?: () => void
}