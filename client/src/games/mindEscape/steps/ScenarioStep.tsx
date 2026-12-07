import type { Option, Scenario } from '../types';

interface Props {
    scenario: Scenario;
    index: number;
    total: number;
    onChoose: (option: Option) => void;
}

export default function ScenarioStep({ scenario, index, total, onChoose }: Props) {
    return (
        <div style={wrap}>
            <div style={progressRow}>
                <span style={badge}>{scenario.title}</span>
                <span style={counter}>{index + 1} / {total}</span>
            </div>
            <div style={progressBar}>
                <div style={{ ...progressFill, width: `${((index + 1) / total) * 100}%` }} />
            </div>

            <div style={card}>
                <p style={prompt}>{scenario.prompt}</p>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
                {scenario.options.map((opt) => (
                    <button key={opt.id} style={optionBtn} onClick={() => onChoose(opt)}>
                        {opt.text}
                    </button>
                ))}
            </div>

            <p style={hint}>沒有標準答案，選最像你當下反應的那一個。</p>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' };
const progressRow: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 };
const badge: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: '#4f46e5' };
const counter: React.CSSProperties = { fontSize: 13, color: '#9ca3af' };
const progressBar: React.CSSProperties = { height: 6, background: '#e5e7eb', borderRadius: 99, overflow: 'hidden', marginBottom: 28 };
const progressFill: React.CSSProperties = { height: '100%', background: '#4f46e5', transition: 'width .3s ease' };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 1px 3px rgba(0,0,0,.04)' };
const prompt: React.CSSProperties = { fontSize: 17, lineHeight: 1.8, color: '#111827', margin: 0 };
const optionBtn: React.CSSProperties = { textAlign: 'left', padding: '16px 18px', fontSize: 15, lineHeight: 1.6, color: '#1f2937', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', transition: 'all .15s ease' };
const hint: React.CSSProperties = { marginTop: 20, fontSize: 13, color: '#9ca3af', textAlign: 'center' };