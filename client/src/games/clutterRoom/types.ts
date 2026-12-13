export interface RoomItem {
    id: string;
    name: string;
    emoji: string;
    initialX: number; // 初始 X 座標
    initialY: number; // 初始 Y 座標
    targetZoneId: string; // 應該去哪裡 (如: bookshelf, trash)
    currentX: number;
    currentY: number;
    isPlaced: boolean;
}

export interface ActionLog {
    itemId: string;
    targetZoneId: string;
    isCorrectTarget: boolean;
    timestamp: number;
}