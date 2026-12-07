export default function IntroStep({ onStart }: { onStart: () => void }) {
    return (
        <div style={wrap}>
            <h1 style={h1}>心理狀態密室逃脫</h1>
            <p style={lead}>
                你將走進十個情境。每個情境沒有標準答案，<br />
                只有你當下最想做的選擇。
            </p>
            <div style={card}>
                <p style={cardTitle}>怎麼玩</p>
                <ul style={ul}>
                    <li>每關讀完情境，選一個最像你的反應。</li>
                    <li>十關結束，你會拿到一張「選擇地圖」。</li>
                </ul>
                <p style={note}>
                    這不是性格鑑定，而是讓你看看：<br />
                    「我原來常這樣選。」
                </p>
            </div>
            <button style={primaryBtn} onClick={onStart}>開始逃脫</button>
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '48px 20px', fontFamily: 'system-ui, sans-serif' };
const h1: React.CSSProperties = { fontSize: 28, marginBottom: 12, color: '#1f2937' };
const lead: React.CSSProperties = { fontSize: 16, lineHeight: 1.7, color: '#4b5563', marginBottom: 24 };
const card: React.CSSProperties = { background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, marginBottom: 24 };
const cardTitle: React.CSSProperties = { fontWeight: 700, marginBottom: 12, color: '#111827' };
const ul: React.CSSProperties = { paddingLeft: 20, lineHeight: 2, color: '#374151', margin: 0 };
const note: React.CSSProperties = { marginTop: 16, fontSize: 14, color: '#6b7280', lineHeight: 1.7 };
const primaryBtn: React.CSSProperties = { width: '100%', padding: '14px 0', fontSize: 16, fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', borderRadius: 12, cursor: 'pointer' };