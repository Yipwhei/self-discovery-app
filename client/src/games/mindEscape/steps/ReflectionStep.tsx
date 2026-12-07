import type { ChoiceRecord } from '../types';

interface Props {
    choices: ChoiceRecord[];
    onRestart: () => void;
    onComplete?: () => void;
}

export default function ReflectionStep({ choices, onRestart, onComplete }: Props) {
    return (
        <div style={wrap}>
            <h2 style={h2}>最後，把詮釋權還給你</h2>
            <p style={sub}>回饋只是鏡子，怎麼解讀，由你決定。</p>

            <div style={card}>
                <ul style={ul}>
                    <li>這張選擇地圖，有哪一點讓你意外？</li>
                    <li>有哪一個選擇，是你「其實可以選別的路」？</li>
                    <li>如果隔兩週再玩一次，你猜自己的地圖會一樣嗎？</li>
                </ul>
            </div>

            <div style={hintCard}>
                <p style={hintText}>
                    穩定的部分，才比較接近特質；<br />
                    一次性的選擇，更多是當下的狀態。
                </p>
            </div>

            {onComplete && (
                <button style={primaryBtn} onClick={onComplete}>完成，回到遊戲選擇</button>
            )}
            <button style={secondaryBtn} onClick={onRestart}>再玩一次</button>
            <p style={footnote}>你這次共完成 {choices.length} 個情境。</p>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' };
const h2: React.CSSProperties = { fontSize: 22, marginBottom: 8, color: '#111827' };
const sub: React.CSSProperties = { fontSize: 14, color: '#6b7280', marginBottom: 20 };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginBottom: 16 };
const ul: React.CSSProperties = { paddingLeft: 20, lineHeight: 2.1, color: '#374151', margin: 0 };
const hintCard: React.CSSProperties = { background: '#f9fafb', borderRadius: 16, padding: 20, marginBottom: 24 };
const hintText: React.CSSProperties = { fontSize: 14, lineHeight: 1.9, color: '#6b7280', margin: 0 };
const primaryBtn: React.CSSProperties = { width: '100%', padding: '14px 0', fontSize: 16, fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', borderRadius: 12, cursor: 'pointer' };
const secondaryBtn: React.CSSProperties = { width: '100%', padding: '14px 0', fontSize: 16, fontWeight: 700, color: '#4f46e5', background: '#fff', border: '2px solid #4f46e5', borderRadius: 12, cursor: 'pointer', marginTop: 12 };
const footnote: React.CSSProperties = { marginTop: 16, fontSize: 12, color: '#9ca3af', textAlign: 'center' };