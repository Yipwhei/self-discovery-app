import type { ChoiceRecord } from '../types';
import { buildFeedback } from '../data/feedback';

interface Props {
    choices: ChoiceRecord[];
    onNext: () => void;
}

export default function FeedbackStep({ choices, onNext }: Props) {
    const fb = buildFeedback(choices);

    return (
        <div style={wrap}>
            <h2 style={h2}>你的選擇地圖</h2>

            <div style={card}>
                <p style={layerTitle}>① 模式描述</p>
                <p style={pattern}>{fb.pattern}</p>
            </div>

            <div style={card}>
                <p style={layerTitle}>② 傾向提醒</p>
                <p style={body}>{fb.reminder}</p>
            </div>

            <div style={card}>
                <p style={layerTitle}>③ 反思問題</p>
                <ul style={ul}>
                    {fb.questions.map((q, i) => <li key={i}>{q}</li>)}
                </ul>
            </div>

            <div style={takeawayCard}>
                <p style={takeawayTitle}>帶走的一句話</p>
                <p style={takeawayText}>{fb.takeaway}</p>
            </div>

            <button style={primaryBtn} onClick={onNext}>繼續</button>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' };
const h2: React.CSSProperties = { fontSize: 22, marginBottom: 20, color: '#111827' };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginBottom: 16 };
const layerTitle: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: '#4f46e5', marginBottom: 10 };
const pattern: React.CSSProperties = { fontSize: 15, lineHeight: 1.9, color: '#111827', whiteSpace: 'pre-line', margin: 0 };
const body: React.CSSProperties = { fontSize: 15, lineHeight: 1.8, color: '#374151', margin: 0 };
const ul: React.CSSProperties = { paddingLeft: 20, lineHeight: 2, color: '#374151', margin: 0 };
const takeawayCard: React.CSSProperties = { background: '#eef2ff', borderRadius: 16, padding: 20, marginBottom: 24 };
const takeawayTitle: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: '#4338ca', marginBottom: 8 };
const takeawayText: React.CSSProperties = { fontSize: 15, lineHeight: 1.9, color: '#312e81', whiteSpace: 'pre-line', margin: 0 };
const primaryBtn: React.CSSProperties = { width: '100%', padding: '14px 0', fontSize: 16, fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', borderRadius: 12, cursor: 'pointer' };