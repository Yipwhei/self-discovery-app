import React, { useState, useRef } from 'react';
import { INITIAL_ITEMS, ZONES } from './data';
import type { RoomItem, ActionLog } from './types';
import { ResultStep } from './ResultStep';

interface ClutterRoomProps {
    onComplete?: (data: any) => void;
    onExit?: () => void;
}

export default function ClutterRoom({ onComplete, onExit }: ClutterRoomProps) {
    const [step, setStep] = useState<'intro' | 'play' | 'result'>('intro');
    const [items, setItems] = useState<RoomItem[]>(INITIAL_ITEMS);
    const [logs, setLogs] = useState<ActionLog[]>([]);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [startTime, setStartTime] = useState<number>(0);

    const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handlePointerDown = (e: React.PointerEvent, id: string) => {
        e.preventDefault();
        const item = items.find(i => i.id === id);
        if (!item) return;

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const offsetX = e.clientX - rect.left - item.currentX;
        const offsetY = e.clientY - rect.top - item.currentY;

        dragRef.current = { id, offsetX, offsetY };
        setDraggingId(id);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!dragRef.current || !containerRef.current) return;
        const { id, offsetX, offsetY } = dragRef.current;
        const rect = containerRef.current.getBoundingClientRect();

        let newX = e.clientX - rect.left - offsetX;
        let newY = e.clientY - rect.top - offsetY;

        newX = Math.max(0, Math.min(newX, rect.width - 60));
        newY = Math.max(0, Math.min(newY, rect.height - 60));

        setItems(prev => prev.map(item => item.id === id ? { ...item, currentX: newX, currentY: newY } : item));
    };

    const handlePointerUp = () => {
        if (!dragRef.current) return;
        const { id } = dragRef.current;

        const item = items.find(i => i.id === id);
        if (!item) return;

        let droppedInZone = false;
        let matchedZoneId = '';

        // 物品中心點
        const itemCenterX = item.currentX + 30;
        const itemCenterY = item.currentY + 30;

        ZONES.forEach(zone => {
            const zoneCenterX = zone.x + zone.w / 2;
            const zoneCenterY = zone.y + zone.h / 2;
            // 計算中心點距離 (放寬到 80px，只要靠近就會自動吸附)
            const dist = Math.sqrt(Math.pow(itemCenterX - zoneCenterX, 2) + Math.pow(itemCenterY - zoneCenterY, 2));

            if (dist < 80) {
                droppedInZone = true;
                matchedZoneId = zone.id;
            }
        });

        if (droppedInZone) {
            const isCorrect = matchedZoneId === item.targetZoneId;
            setLogs(prev => [...prev, { itemId: id, targetZoneId: matchedZoneId, isCorrectTarget: isCorrect, timestamp: Date.now() }]);

            const zone = ZONES.find(z => z.id === matchedZoneId);
            if (zone) {
                // 只要靠近就強制居中吸附
                setItems(prev => prev.map(i => i.id === id ? {
                    ...i,
                    currentX: zone.x + zone.w / 2 - 30,
                    currentY: zone.y + zone.h / 2 - 30,
                    isPlaced: isCorrect // 只有放對才鎖定，放錯的可以繼續拖
                } : i));
            }
        }

        dragRef.current = null;
        setDraggingId(null);
    };

    const handleFinish = () => {
        const timeSpent = Math.floor((Date.now() - startTime) / 1000);
        const placedCount = items.filter(i => i.isPlaced).length;
        const totalItems = items.length;
        const totalMoves = logs.length;
        const uniqueItemsMoved = new Set(logs.map(l => l.itemId)).size;
        const correctMoves = logs.filter(l => l.isCorrectTarget).length;

        // 計算五大行為傾向分數
        const scoreOrder = Math.min(100, (placedCount / totalItems) * 100);
        const scoreExplore = Math.min(100, (uniqueItemsMoved / totalItems) * 100);
        const scoreSpeed = Math.max(0, 100 - (timeSpent / 2));
        const scoreFocus = totalMoves === 0 ? 0 : Math.min(100, (correctMoves / totalMoves) * 100);
        const scoreControl = Math.min(100, (placedCount / 8) * 100);
        const pressureScore = Math.min(100, Math.round((uniqueItemsMoved * 10) + (timeSpent / 5)));

        // 判定風格
        let styleTitle = '隨心所欲型';
        let styleDesc = '你覺得舒服比整齊重要，不受框架限制。對你來說，空間是自由的，不需要刻意討好規則。';
        if (placedCount >= 6) {
            styleTitle = '秩序掌控型';
            styleDesc = '你喜歡事物有明確的位置，能從整理中獲得掌控感與平靜。你對環境有很高的要求。';
        } else if (placedCount > 2) {
            styleTitle = '實用平衡型';
            styleDesc = '你會把重要東西歸位，但保留一點隨性。你是個懂得在「秩序」與「自由」之間找平衡的人。';
        } else if (timeSpent < 15 && totalMoves > 0) {
            styleTitle = '直覺探索型';
            styleDesc = '你做事果斷，快速掃視環境後就做出行動。你不喜歡在無關緊要的細節上糾結太久。';
        }

        if (onComplete) {
            onComplete({
                timeSpent,
                placedCount,
                topTraits: [styleTitle],
                summaryText: styleDesc,
                radarData: [
                    { subject: '秩序偏好', A: scoreOrder },
                    { subject: '探索欲望', A: scoreExplore },
                    { subject: '專注度', A: scoreFocus },
                    { subject: '決策速度', A: scoreSpeed },
                    { subject: '掌控感', A: scoreControl },
                ],
                barData: [
                    { name: '掌控感', value: scoreControl },
                    { name: '決策負荷', value: pressureScore },
                ]
            });
        }
        setStep('result');
    };

    if (step === 'intro') {
        return (
            <div style={{ textAlign: 'center', padding: '40px' }}>
                <h2>🧹 亂中有序：我的整理風格小測</h2>
                <p style={{ color: '#666', lineHeight: '1.6', maxWidth: '500px', margin: '20px auto' }}>
                    這裡是一個非常凌亂的房間。<br />
                    <strong>沒有規定怎麼整理，你可以隨便移動，也可以把它們放回你覺得適合的位置。</strong><br />
                    （靠近目標虛線框時，系統會自動幫你對齊）
                </p>
                <button
                    onClick={() => { setStep('play'); setStartTime(Date.now()); }}
                    style={{ padding: '12px 32px', fontSize: '16px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                    進入房間
                </button>
            </div>
        );
    }

    if (step === 'result') {
        const timeSpent = Math.floor((Date.now() - startTime) / 1000);
        return (
            <ResultStep
                items={items}
                logs={logs}
                timeSpent={timeSpent}
                onRestart={() => {
                    setStep('intro');
                    setItems(INITIAL_ITEMS);
                    setLogs([]);
                }}
                onExit={onExit}
            />
        );
    }

    return (
        <div style={{ position: 'relative' }}>
            <div
                ref={containerRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '450px',
                    backgroundColor: '#fdf6e3',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '2px dashed #ccc',
                    userSelect: 'none',
                    touchAction: 'none'
                }}
            >
                {ZONES.map(zone => {
                    // 判斷當前拖拽的物品是否靠近這個區域，給予發光提示
                    let isNear = false;
                    if (draggingId) {
                        const dragItem = items.find(i => i.id === draggingId);
                        if (dragItem) {
                            const itemCenterX = dragItem.currentX + 30;
                            const itemCenterY = dragItem.currentY + 30;
                            const zoneCenterX = zone.x + zone.w / 2;
                            const zoneCenterY = zone.y + zone.h / 2;
                            const dist = Math.sqrt(Math.pow(itemCenterX - zoneCenterX, 2) + Math.pow(itemCenterY - zoneCenterY, 2));
                            if (dist < 80) isNear = true;
                        }
                    }

                    return (
                        <div key={zone.id} style={{
                            position: 'absolute', left: zone.x, top: zone.y, width: zone.w, height: zone.h,
                            border: isNear ? '2px solid #10b981' : '2px dashed #a8a29e',
                            backgroundColor: isNear ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                            borderRadius: '8px', display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', color: isNear ? '#10b981' : '#a8a29e',
                            fontSize: '12px', transition: 'all 0.2s'
                        }}>
                            <span style={{ fontSize: '24px' }}>{zone.emoji}</span>
                            {zone.name}
                        </div>
                    );
                })}

                {items.map(item => (
                    <div
                        key={item.id}
                        onPointerDown={(e) => handlePointerDown(e, item.id)}
                        style={{
                            position: 'absolute',
                            left: item.currentX,
                            top: item.currentY,
                            width: '60px',
                            height: '60px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            boxShadow: draggingId === item.id ? '0 8px 16px rgba(0,0,0,0.2)' : '0 2px 6px rgba(0,0,0,0.1)',
                            cursor: draggingId === item.id ? 'grabbing' : 'grab',
                            transform: draggingId === item.id ? 'scale(1.1)' : 'scale(1)',
                            transition: draggingId === item.id ? 'none' : 'transform 0.1s',
                            zIndex: draggingId === item.id ? 10 : 1,
                            pointerEvents: item.isPlaced ? 'none' : 'auto',
                            opacity: item.isPlaced ? 0.6 : 1
                        }}
                    >
                        <span style={{ fontSize: '28px', pointerEvents: 'none' }}>{item.emoji}</span>
                        <span style={{ fontSize: '10px', color: '#666', pointerEvents: 'none' }}>{item.name}</span>
                    </div>
                ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <p style={{ color: '#888', fontSize: '14px', marginBottom: '10px' }}>拖拽物品到虛線框內（或隨便亂放都可以）</p>
                <button
                    onClick={handleFinish}
                    style={{ padding: '12px 32px', fontSize: '16px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)' }}
                >
                    我整理好了 / 結束體驗
                </button>
            </div>
        </div>
    );
}