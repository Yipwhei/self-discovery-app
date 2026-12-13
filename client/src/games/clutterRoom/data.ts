import type { RoomItem } from './types';

export const INITIAL_ITEMS: RoomItem[] = [
    { id: '1', name: '漫畫書', emoji: '📚', initialX: 50, initialY: 200, targetZoneId: 'bookshelf', currentX: 50, currentY: 200, isPlaced: false },
    { id: '2', name: '臭襪子', emoji: '🧦', initialX: 150, initialY: 250, targetZoneId: 'laundry', currentX: 150, currentY: 250, isPlaced: false },
    { id: '3', name: '空水樽', emoji: '🥤', initialX: 250, initialY: 150, targetZoneId: 'trash', currentX: 250, currentY: 150, isPlaced: false },
    { id: '4', name: '耳機', emoji: '🎧', initialX: 80, initialY: 80, targetZoneId: 'desk', currentX: 80, currentY: 80, isPlaced: false },
    { id: '5', name: '零食包裝', emoji: '🍟', initialX: 300, initialY: 280, targetZoneId: 'trash', currentX: 300, currentY: 280, isPlaced: false },
    { id: '6', name: '教科書', emoji: '📖', initialX: 200, initialY: 50, targetZoneId: 'bookshelf', currentX: 200, currentY: 50, isPlaced: false },
    { id: '7', name: '髒衣服', emoji: '👕', initialX: 400, initialY: 100, targetZoneId: 'laundry', currentX: 400, currentY: 100, isPlaced: false },
    { id: '8', name: '充電線', emoji: '🔌', initialX: 120, initialY: 320, targetZoneId: 'desk', currentX: 120, currentY: 320, isPlaced: false },
];

export const ZONES = [
    { id: 'bookshelf', name: '書架', emoji: '🗄️', x: 500, y: 50, w: 120, h: 100 },
    { id: 'desk', name: '書桌', emoji: '🪑', x: 500, y: 180, w: 120, h: 100 },
    { id: 'laundry', name: '洗衣籃', emoji: '🧺', x: 500, y: 310, w: 120, h: 100 },
    { id: 'trash', name: '垃圾桶', emoji: '🗑️', x: 200, y: 350, w: 80, h: 80 },
];