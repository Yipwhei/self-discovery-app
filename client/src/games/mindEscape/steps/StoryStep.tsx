// steps/StoryStep.tsx
import type { StoryNode, StoryOption } from '../types';

interface Props {
    node: StoryNode;
    onChoose: (option: StoryOption) => void;
}

// 🌟 圖片檔名對應表（把節點 ID 對應到你截圖中的檔名）
const imageMap: Record<string, string> = {
    'room_start': '1.jpg',       // 房間開場借用 1.1
    'common_1_1': '1.1.jpg',
    'common_1_2': '1.2.jpg',
    'common_2_1': '2.1.jpg',
    'common_2_2': '2.2.jpg',
    'left_b1_3_1': '3.1_left.jpg',
    'right_3f_3_1': '3.1_right.jpg',
    'left_b1_3_2': '3.2_left.jpg',
    'right_3f_3_2': '3.2_right.jpg',
    'left_left_4_1': '4.1_left_left.jpg',
    'left_right_4_1': '4.1_left_right.jpg',
    'right_3f_4_1': '4.1_right.jpg',
    'left_left_4_2': '4.2_left_left.jpg',
    'left_right_4_2': '4.2_left_right.jpg',
    'right_3f_4_2': '4.2_right.jpg',
    'left_left_5_1': '5.1_left_left.jpg',
    'left_right_5_1': '5.1_left_right.jpg',
    'right_left_5_1': '5.1_right_left.jpg',
    'right_right_5_1': '5.1_right_right.jpg',
    'left_left_5_2': '5.2_left_left.jpg',
    'left_right_5_2': '5.2_left_right.jpg',
    'right_left_5_2': '5.2_right_left.jpg',
    'right_right_5_2': '5.2_right_right.jpg',
};

export default function StoryStep({ node, onChoose }: Props) {
    // 取得對應的圖片路徑
    const fileName = imageMap[node.id];
    const imageSrc = fileName ? `/images/mindEscape/${fileName}` : null;

    return (
        <div style={wrap}>

            {/* 1. 標題與劇情描述 */}
            {node.title && <h2 style={h2}>{node.title}</h2>}
            <div style={{ marginBottom: 20 }}>
                {node.narration.map((text, i) => (
                    <p key={i} style={narration}>{text}</p>
                ))}
            </div>

            {/* 2. 劇情圖片（置中顯示） */}
            {imageSrc && (
                <div style={imageContainer}>
                    <img
                        src={imageSrc}
                        alt={node.title || '劇情插圖'}
                        style={imageStyle}
                    />
                </div>
            )}

            {/* 3. 互動組件 (門) */}
            {node.type === 'interaction' && node.interactionType === 'door' && (
                <div style={{ textAlign: 'center', margin: '40px 0' }}>
                    <button
                        style={doorBtn}
                        onClick={() => onChoose(node.options![0])}
                    >
                        🚪 推開門
                    </button>
                </div>
            )}

            {/* 4. 選擇題選項（在圖片下方） */}
            {node.type === 'choice' && node.options && (
                <div style={{ display: 'grid', gap: 12 }}>
                    {node.options.map(opt => (
                        <button
                            key={opt.id}
                            onClick={() => onChoose(opt)}
                            style={optionBtn}
                        >
                            {opt.text}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

const wrap: React.CSSProperties = { maxWidth: 640, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' };
const h2: React.CSSProperties = { fontSize: 22, marginBottom: 16, color: '#111827' };
const narration: React.CSSProperties = { lineHeight: 1.8, color: '#374151', margin: '0 0 8px' };

// 圖片容器與圖片樣式
const imageContainer: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    background: '#f3f4f6',
};
const imageStyle: React.CSSProperties = {
    width: '100%',
    maxHeight: 360,
    objectFit: 'cover', // 保持比例填滿，若要完整顯示可改為 'contain'
    display: 'block',
};

// 按鈕樣式
const doorBtn: React.CSSProperties = { width: 100, height: 200, background: '#8b5cf6', color: '#fff', fontSize: 18, fontWeight: 'bold', border: 'none', borderRadius: 8, cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
const optionBtn: React.CSSProperties = { padding: '16px 18px', fontSize: 15, lineHeight: 1.6, color: '#1f2937', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' };