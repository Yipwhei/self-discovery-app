// steps/EndingStep.tsx
import type { StoryNode, StoryFlags } from '../types';

interface Props {
    node: StoryNode;
    flags: StoryFlags;
    onNext: () => void;
}

export default function EndingStep({ node, flags, onNext }: Props) {
    const isGood = node.endingId === 'good';

    const endingInfo = isGood
        ? {
            title: '🌟 完美逃脫',
            color: '#4f46e5',
            desc: '你找到了出口，也找到了自己。',
        }
        : {
            title: '🌑 無盡輪迴',
            color: '#374151',
            desc: '你雖然逃出了建築，卻似乎還留在原地。',
        };

    // 依 flags 產生一句「路線回顧」，不直接暴露分數，只給方向感
    const pathSummary = (() => {
        if (flags.path === 'left') {
            return flags.hasMap
                ? '你走過地下室，也收下了那張寫著警告的地圖。'
                : '你走過地下室，但沒帶走任何能指路的东西。';
        }
        if (flags.path === 'right') {
            return flags.friendTrust > 0
                ? '你走過 3F 病房，朋友一路拉著你往前。'
                : '你走過 3F 病房，最後只剩自己的腳步聲。';
        }
        return '你走了很長一段路，最後停在這裡。';
    })();

    return (
        <div style={wrap}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <h1 style={{ ...title, color: endingInfo.color }}>{endingInfo.title}</h1>
                <p style={desc}>{endingInfo.desc}</p>
            </div>

            <div style={card}>
                {node.narration.map((text, i) => (
                    <p key={i} style={narration}>{text}</p>
                ))}
            </div>

            <div style={hintCard}>
                <p style={hintLabel}>你走過的路</p>
                <p style={hintText}>{pathSummary}</p>
            </div>

            <button style={primaryBtn} onClick={onNext}>
                查看我的選擇地圖
            </button>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '48px 20px', fontFamily: 'system-ui, sans-serif' };
const title: React.CSSProperties = { fontSize: 28, marginBottom: 10 };
const desc: React.CSSProperties = { fontSize: 14, color: '#6b7280', margin: 0 };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, marginBottom: 16 };
const narration: React.CSSProperties = { fontSize: 16, lineHeight: 1.9, color: '#111827', margin: '0 0 8px' };
const hintCard: React.CSSProperties = { background: '#eef2ff', borderRadius: 16, padding: 20, marginBottom: 24 };
const hintLabel: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: '#4338ca', marginBottom: 8 };
const hintText: React.CSSProperties = { fontSize: 14, lineHeight: 1.9, color: '#312e81', margin: 0 };
const primaryBtn: React.CSSProperties = { width: '100%', padding: '14px 0', fontSize: 16, fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', borderRadius: 12, cursor: 'pointer' };