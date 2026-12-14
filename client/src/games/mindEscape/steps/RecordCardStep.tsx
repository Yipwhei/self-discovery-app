// steps/RecordCardStep.tsx
import type { ChoiceRecord } from '../types';
import { markers } from '../data/markers';
import { storyNodes } from '../data/storyNodes';
import { getReportData } from '../data/feedback';

interface Props {
    choices: ChoiceRecord[];
    endingId: string | null;
    onNext: () => void;
    /** 儲存中：按鈕顯示 loading 並禁用 */
    saving?: boolean;
}

export default function RecordCardStep({ choices, endingId, onNext, saving = false }: Props) {
    const report = getReportData(choices);

    const getEndingInfo = (id: string | null) => {
        switch (id) {
            case 'good':
                return { title: '🌟 完美逃脫', color: '#4f46e5', desc: '你找到了出口，也找到了自己。' };
            case 'bad':
                return { title: '🌑 無盡輪迴', color: '#374151', desc: '你雖然逃出了建築，卻似乎還留在原地。' };
            default:
                return { title: '你的專屬自我認識報告', color: '#111827', desc: '此結果僅供自我認識參考，非心理診斷工具。' };
        }
    };
    const endingInfo = getEndingInfo(endingId);

    // 繪製雷達圖的輔助函式
    const renderRadarChart = () => {
        const cx = 150, cy = 130, r = 90;

        const points = report.radarData.map((d, i) => {
            const angle = (Math.PI * 2 * i) / report.radarData.length - Math.PI / 2;
            const ratio = Math.min(1, d.A / d.fullMark);
            return `${cx + r * ratio * Math.cos(angle)},${cy + r * ratio * Math.sin(angle)}`;
        }).join(' ');

        const bgPoints = report.radarData.map((_, i) => {
            const angle = (Math.PI * 2 * i) / report.radarData.length - Math.PI / 2;
            return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
        }).join(' ');

        return (
            <svg width="300" height="260" viewBox="0 0 300 260" style={{ maxWidth: '100%', height: 'auto' }}>
                <polygon points={bgPoints} fill="#f9fafb" stroke="#e5e7eb" strokeWidth="2" />
                {[0.33, 0.66].map((scale) => {
                    const p = report.radarData.map((_, i) => {
                        const angle = (Math.PI * 2 * i) / report.radarData.length - Math.PI / 2;
                        return `${cx + r * scale * Math.cos(angle)},${cy + r * scale * Math.sin(angle)}`;
                    }).join(' ');
                    return <polygon key={scale} points={p} fill="none" stroke="#e5e7eb" strokeWidth="1" />;
                })}
                <polygon points={points} fill="rgba(139, 92, 246, 0.4)" stroke="#8b5cf6" strokeWidth="2" />
                {report.radarData.map((d, i) => {
                    const angle = (Math.PI * 2 * i) / report.radarData.length - Math.PI / 2;
                    const lx = cx + (r + 20) * Math.cos(angle);
                    const ly = cy + (r + 20) * Math.sin(angle);
                    return (
                        <text key={d.subject} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="#6b7280">
                            {d.subject}
                        </text>
                    );
                })}
            </svg>
        );
    };

    return (
        <div style={wrap}>
            <div style={{ textAlign: 'center', marginBottom: 30 }}>
                <h1 style={{ fontSize: 28, color: endingInfo.color, marginBottom: 10 }}>
                    {endingInfo.title}
                </h1>
                <p style={{ color: '#6b7280', fontSize: 14 }}>{endingInfo.desc}</p>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
                {/* 左側：性格特質傾向 (雷達圖) */}
                <div style={card}>
                    <h2 style={cardTitle}>五大特質傾向</h2>
                    {renderRadarChart()}
                    <p style={summaryText}>{report.summaryText}</p>
                </div>

                {/* 右側：情緒與壓力狀態 (長條圖) */}
                <div style={card}>
                    <h2 style={cardTitle}>情緒與壓力狀態</h2>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 180, paddingTop: 20, borderBottom: '1px solid #e5e7eb', width: '100%' }}>
                        {report.barData.map((d) => (
                            <div key={d.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 60 }}>
                                <div style={{ height: `${Math.max(4, (d.value / 100) * 150)}px`, width: 40, backgroundColor: '#6ee7b7', borderRadius: '4px 4px 0 0', transition: 'height 1s ease-out' }} />
                                <span style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>{d.name}</span>
                            </div>
                        ))}
                    </div>
                    <p style={{ marginTop: 20, fontSize: 14, color: '#4b5563', textAlign: 'center' }}>
                        你的主要特質：<br />
                        <strong>{report.topTraits.length > 0 ? report.topTraits.join('、') : '探索中'}</strong>
                    </p>
                </div>
            </div>

            {/* 詳細的日誌紀錄 */}
            <div style={{ ...card, marginTop: 20, width: '100%' }}>
                <h3 style={{ ...cardTitle, fontSize: 16 }}>詳細逃脫日誌</h3>
                <div style={{ display: 'grid', gap: 12, width: '100%' }}>
                    {choices.map((c, index) => {
                        const m = markers[c.marker];
                        const node = storyNodes[c.nodeId];
                        const option = node?.options?.find((o) => o.id === c.optionId);

                        if (!node) return null;

                        return (
                            <div key={`${c.nodeId}-${index}`} style={entry}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontWeight: 'bold', color: '#374151' }}>
                                        {node.title || `節點 ${c.nodeId}`}
                                    </span>
                                    <span style={{ color: m?.color || '#9ca3af', fontWeight: 'bold' }}>
                                        {m?.icon} {m?.label}
                                    </span>
                                </div>
                                <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6b7280' }}>
                                    {option?.text || '（未知的選擇）'}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 🌟 新增：獎勵提示區塊 */}
            <div style={{
                marginTop: 30,
                padding: 16,
                background: '#FFF8DC',
                border: '2px dashed #FFD700',
                borderRadius: 12,
                textAlign: 'center',
                maxWidth: 400,
                margin: '30px auto'
            }}>
                <h3 style={{ margin: '0 0 8px 0', color: '#B8860B', fontSize: 18 }}>
                    🎉 恭喜完成測驗！
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
                    你獲得了 <strong style={{ color: '#FF9800', fontSize: 18 }}>2 顆星 🌟</strong><br />
                    可以前往「星星商店」佈置你的頭像與勳章。
                </p>
            </div>

            {/* 修改按鈕文字，讓儲存時的狀態更清楚 */}
            <button
                style={{
                    ...primaryBtn,
                    opacity: saving ? 0.6 : 1,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    background: saving ? '#9ca3af' : '#4f46e5', // 儲存中變灰色
                }}
                onClick={onNext}
                disabled={saving}
            >
                {saving ? '正在保存你的專屬獎勵...' : '保存報告並回首頁'}
            </button>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 800, margin: '0 auto', padding: '20px', fontFamily: 'system-ui, sans-serif' };
const card: React.CSSProperties = { flex: 1, minWidth: 300, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' };
const cardTitle: React.CSSProperties = { fontSize: 18, fontWeight: 'bold', marginBottom: 20, color: '#111827', alignSelf: 'flex-start' };
const summaryText: React.CSSProperties = { marginTop: 20, fontSize: 15, fontWeight: 'bold', color: '#4f46e5', textAlign: 'center' };
const entry: React.CSSProperties = { padding: '12px', background: '#f9fafb', borderRadius: 8, border: '1px solid #f3f4f6' };
const primaryBtn: React.CSSProperties = { width: '100%', maxWidth: 300, display: 'block', margin: '30px auto 0', padding: '14px 0', fontSize: 16, fontWeight: 'bold', color: '#fff', border: 'none', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s' };