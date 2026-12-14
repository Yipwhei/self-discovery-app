// client/src/games/clutterRoom/steps/ResultStep.tsx
import React, { useState } from 'react'; // 🌟 引入 useState
import type { RoomItem, ActionLog } from './types';

interface Props {
    items: RoomItem[];
    logs: ActionLog[];
    timeSpent: number;
    onRestart: () => void;
    onExit?: () => void;
}

export const ResultStep: React.FC<Props> = ({ items, logs, timeSpent, onRestart, onExit }) => {
    const [isSaving, setIsSaving] = useState(false); // 🌟 新增儲存狀態

    const placedCount = items.filter(i => i.isPlaced).length;
    const totalItems = items.length;
    const totalMoves = logs.length;
    const uniqueItemsMoved = new Set(logs.map(l => l.itemId)).size;
    const correctMoves = logs.filter(l => l.isCorrectTarget).length;

    // 維度分數
    const scoreOrder = Math.min(100, (placedCount / totalItems) * 100);
    const scoreExplore = Math.min(100, (uniqueItemsMoved / totalItems) * 100);
    const scoreSpeed = Math.max(0, 100 - (timeSpent / 2));
    const scoreFocus = totalMoves === 0 ? 0 : Math.min(100, (correctMoves / totalMoves) * 100);
    const scoreControl = Math.min(100, (placedCount / 8) * 100);

    const controlScore = Math.round(scoreControl);
    const pressureScore = Math.min(100, Math.round((uniqueItemsMoved * 10) + (timeSpent / 5)));

    // 風格判定優化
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

    const points = [scoreOrder, scoreExplore, scoreFocus, scoreSpeed, scoreControl];
    const labels = ['秩序偏好', '探索欲望', '專注度', '決策速度', '掌控感'];
    const center = 100;
    const radius = 70;

    const getPoint = (score: number, index: number) => {
        const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
        const r = (score / 100) * radius;
        return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
    };

    const dataPolygon = points.map((score, i) => getPoint(score, i)).join(' ');

    // 🌟 處理點擊儲存
    const handleExit = () => {
        if (onExit) {
            setIsSaving(true);
            onExit();
        }
    };

    return (
        <div style={{ textAlign: 'center', padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h2>✨ 你的整理風格是：{styleTitle}</h2>
            <p style={{ fontSize: '16px', color: '#666', marginBottom: '30px' }}>{styleDesc}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                {/* 左側：雷達圖 */}
                <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #eee', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>📊 五大行為傾向</h3>
                    <svg viewBox="0 0 200 200" style={{ width: '100%', height: 'auto' }}>
                        {[0.25, 0.5, 0.75, 1].map((scale, i) => (
                            <polygon
                                key={i}
                                points={[100, 100, 100, 100, 100].map((score, index) => {
                                    const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
                                    const r = radius * scale;
                                    return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
                                }).join(' ')}
                                fill="none" stroke="#e5e7eb" strokeWidth="1"
                            />
                        ))}
                        {[0, 1, 2, 3, 4].map(i => {
                            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                            const x = center + radius * Math.cos(angle);
                            const y = center + radius * Math.sin(angle);
                            return <line key={i} x1={center} y1={center} x2={x} y2={y} stroke="#e5e7eb" strokeWidth="1" />;
                        })}
                        <polygon points={dataPolygon} fill="rgba(139, 92, 246, 0.4)" stroke="#8b5cf6" strokeWidth="2" />
                        {points.map((score, i) => {
                            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                            const x = center + (radius + 20) * Math.cos(angle);
                            const y = center + (radius + 20) * Math.sin(angle);
                            return (
                                <g key={i}>
                                    <circle cx={getPoint(score, i).split(',')[0]} cy={getPoint(score, i).split(',')[1]} r="3" fill="#8b5cf6" />
                                    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#4b5563">{labels[i]}</text>
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* 右側：長條圖 */}
                <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #eee', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>💡 空間與心理狀態</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '150px', paddingTop: '20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%' }}>
                            <div style={{ height: '120px', width: '40px', backgroundColor: '#f3f4f6', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'flex-end' }}>
                                <div style={{ width: '100%', height: `${controlScore}%`, backgroundColor: '#34d399', borderRadius: '8px 8px 0 0', transition: 'height 1s ease-in-out' }} />
                            </div>
                            <span style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>掌控感</span>
                            <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#10b981' }}>{controlScore}%</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%' }}>
                            <div style={{ height: '120px', width: '40px', backgroundColor: '#f3f4f6', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'flex-end' }}>
                                <div style={{ width: '100%', height: `${pressureScore}%`, backgroundColor: '#fbbf24', borderRadius: '8px 8px 0 0', transition: 'height 1s ease-in-out' }} />
                            </div>
                            <span style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>決策負荷</span>
                            <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#d97706' }}>{pressureScore}%</span>
                        </div>
                    </div>
                    <p style={{ fontSize: '13px', color: '#888', marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                        {pressureScore > 60 ? '你花了不少心思在嘗試與猶豫，決策對你來說可能有點負擔。' : '你的決策相對果斷，沒有在無關緊要的物品上耗費太多精力。'}
                    </p>
                </div>
            </div>

            <div style={{ backgroundColor: '#f0fdf4', padding: '15px', borderRadius: '8px', display: 'inline-block', textAlign: 'left', marginBottom: '20px' }}>
                <p style={{ margin: '5px 0' }}>⏱️ 停留時間：{timeSpent} 秒</p>
                <p style={{ margin: '5px 0' }}>📦 成功歸位：{placedCount} / {totalItems} 件物品</p>
                <p style={{ margin: '5px 0' }}>🖱️ 移動總次數：{totalMoves} 次</p>
            </div>

            <p style={{ fontSize: '12px', color: '#999', marginBottom: '20px' }}>* 本測試僅供自我覺察，不代表醫療診斷。</p>

            {/* 🌟 新增：獎勵提示區塊 */}
            <div style={{
                padding: '16px',
                background: '#FFF8DC',
                border: '2px dashed #FFD700',
                borderRadius: '12px',
                textAlign: 'center',
                maxWidth: '400px',
                margin: '0 auto 30px auto'
            }}>
                <h3 style={{ margin: '0 0 8px 0', color: '#B8860B', fontSize: '18px' }}>
                    🎉 恭喜完成測驗！
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                    你獲得了 <strong style={{ color: '#FF9800', fontSize: '18px' }}>2 顆星 🌟</strong><br />
                    可以前往「星星商店」佈置你的頭像與勳章。
                </p>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <button
                    onClick={onRestart}
                    disabled={isSaving}
                    style={{ padding: '12px 32px', fontSize: '16px', backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db', borderRadius: '8px', cursor: isSaving ? 'not-allowed' : 'pointer' }}
                >
                    重新體驗
                </button>
                {onExit && (
                    <button
                        onClick={handleExit}
                        disabled={isSaving}
                        style={{
                            padding: '12px 32px',
                            fontSize: '16px',
                            backgroundColor: isSaving ? '#9ca3af' : '#4f46e5',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                            boxShadow: isSaving ? 'none' : '0 4px 6px rgba(79, 70, 229, 0.2)',
                            transition: 'all 0.2s'
                        }}
                    >
                        {isSaving ? '正在保存你的專屬獎勵...' : '保存報告並回首頁'}
                    </button>
                )}
            </div>
        </div>
    );
};