// client/src/games/animalIsland/data/animals.ts
import type { AnimalKey } from '../types'

export const ANIMALS: AnimalKey[] = ['lion', 'turtle', 'chameleon', 'monkey', 'owl']

export const ANIMAL_META: Record<AnimalKey, {
    name: string
    traits: string[]
    dialogue: string
}> = {
    lion: { name: '獅子', traits: ['力量', '領導'], dialogue: '我來決定方向，但你們要告訴我哪裡有危險。' },
    turtle: { name: '烏龜', traits: ['穩定', '耐心'], dialogue: '我走得慢，但我不會丟下任何人。' },
    chameleon: { name: '變色龍', traits: ['適應', '觀察'], dialogue: '我可以變成你們需要的樣子。' },
    monkey: { name: '猴子', traits: ['靈活', '創意'], dialogue: '一定有別條路，我們來試試看。' },
    owl: { name: '貓頭鷹', traits: ['洞察', '夜晚'], dialogue: '白天看不到的，晚上我幫你們看。' },
}