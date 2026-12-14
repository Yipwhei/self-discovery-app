// src/games/aiQuiz/AiQuiz.tsx
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    generateQuestion,
    regenerateOptions,
    calculateResult,
    type AnswerRecord,
    type QuizQuestion,
    type EvaluationResult,
} from '../../api/aiQuizService';

const TOTAL_QUESTIONS = 8;
const BUFFER_SIZE = 2;

type Phase = 'intro' | 'playing' | 'evaluating' | 'result';

interface AiQuizProps {
    onComplete?: (data: { answers: AnswerRecord[]; evaluation: EvaluationResult }) => void;
}

/* ------------------------------- 樣式 ------------------------------- */
const card: CSSProperties = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #e5e7eb',
    flex: 1,
};

const primaryBtn: CSSProperties = {
    padding: '12px 28px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#4f46e5',
    color: '#fff',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'all 0.2s',
};

const ghostBtn: CSSProperties = {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    color: '#4b5563',
    fontSize: '14px',
    cursor: 'pointer',
};

const optionBtn = (isSelected: boolean): CSSProperties => ({
    display: 'block',
    width: '100%',
    textAlign: 'left',
    padding: '14px 16px',
    marginBottom: '10px',
    borderRadius: '10px',
    border: isSelected ? '2px solid #4f46e5' : '2px solid #e5e7eb',
    backgroundColor: isSelected ? '#eef2ff' : '#fff',
    color: '#333',
    fontSize: '15px',
    lineHeight: 1.6,
    cursor: 'pointer',
    transition: 'border-color .15s, background-color .15s',
});

/* ------------------------------ 元件 ------------------------------- */
export default function AiQuiz({ onComplete }: AiQuizProps) {
    const [phase, setPhase] = useState<Phase>('intro');
    const [answers, setAnswers] = useState<AnswerRecord[]>([]);
    const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
    const [queue, setQueue] = useState<QuizQuestion[]>([]);
    const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

    const [selected, setSelected] = useState<number | null>(null);
    const [regenerating, setRegenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false); // 🌟 新增：控制儲存狀態

    const isFetching = useRef(false);

    // 背景預生成
    useEffect(() => {
        if (phase !== 'playing' || isFetching.current) return;
        const currentTotal = answers.length + (currentQuestion ? 1 : 0) + queue.length;
        if (currentTotal >= TOTAL_QUESTIONS) return;
        if (queue.length >= BUFFER_SIZE) return;

        isFetching.current = true;
        const fetchNext = async () => {
            try {
                const next = await generateQuestion({
                    index: currentTotal,
                    total: TOTAL_QUESTIONS,
                    history: answers,
                    askedQuestions: [
                        ...answers.map(a => a.question),
                        ...(currentQuestion ? [currentQuestion.question] : []),
                        ...queue.map(q => q.question),
                    ],
                });
                setQueue(prev => [...prev, next]);
            } catch (err) {
                console.warn('背景生成題目失敗', err);
            } finally {
                isFetching.current = false;
            }
        };
        void fetchNext();
    }, [phase, answers, currentQuestion, queue]);

    /* ---------------------------- 操作 ---------------------------- */
    const handleStart = async () => {
        setAnswers([]);
        setQueue([]);
        setCurrentQuestion(null);
        setEvaluation(null);
        setSelected(null);
        setError(null);
        setPhase('playing');

        isFetching.current = true;
        try {
            const first = await generateQuestion({ index: 0, total: TOTAL_QUESTIONS, history: [], askedQuestions: [] });
            setCurrentQuestion(first);
        } catch (err) {
            setError('題目載入失敗，請重試。');
        } finally {
            isFetching.current = false;
        }
    };

    const handleRegenerate = async () => {
        if (!currentQuestion || regenerating) return;
        setRegenerating(true);
        try {
            const options = await regenerateOptions(currentQuestion.question);
            setCurrentQuestion({ ...currentQuestion, options });
            setSelected(null);
        } catch (err) {
            setError('換選項失敗，請稍後再試。');
        } finally {
            setRegenerating(false);
        }
    };

    const handleNext = () => {
        if (!currentQuestion || selected === null) return;

        const selectedOption = currentQuestion.options[selected];
        const match = selectedOption.match(/^\[([^\]]+)\]\s*(.*)$/);
        let trait = match ? match[1] : '';
        const text = match ? match[2] : selectedOption;

        const validTraits = ['力量', '適應力', '思考力', '安全感', '好奇心'];
        if (!validTraits.includes(trait)) {
            trait = validTraits[Math.floor(Math.random() * validTraits.length)];
        }

        const record: AnswerRecord = {
            question: currentQuestion.question,
            chosen: text,
            trait: trait,
        };
        const nextAnswers = [...answers, record];
        setAnswers(nextAnswers);
        setSelected(null);

        if (nextAnswers.length >= TOTAL_QUESTIONS) {
            setPhase('evaluating');

            setTimeout(() => {
                const result = calculateResult(nextAnswers);
                setEvaluation(result);
                setPhase('result');
            }, 800);
            return;
        }

        if (queue.length > 0) {
            const [nextQ, ...rest] = queue;
            setCurrentQuestion(nextQ);
            setQueue(rest);
        } else {
            setCurrentQuestion(null);
            isFetching.current = true;
            void generateQuestion({
                index: nextAnswers.length,
                total: TOTAL_QUESTIONS,
                history: nextAnswers,
                askedQuestions: nextAnswers.map(a => a.question)
            }).then(q => setCurrentQuestion(q))
                .catch(() => setError('題目載入失敗，請重試。'))
                .finally(() => isFetching.current = false);
        }
    };

    // 🌟 新增：處理完成與儲存的點擊
    const handleFinish = () => {
        if (evaluation) {
            setIsSaving(true);
            onComplete?.({ answers, evaluation });
        }
    };

    /* ----------------------------- 畫面渲染 ----------------------------- */
    if (phase === 'intro') {
        return (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🧠</div>
                <h2 style={{ margin: '0 0 16px' }}>AI 心理小測驗</h2>
                <p style={{ color: '#666', lineHeight: 1.8, marginBottom: '28px' }}>
                    一共 {TOTAL_QUESTIONS} 題，每題由 AI 即時生成。<br />
                    完成後將為你生成專屬的自我認識報告。<br />
                    這不是性格鑑定，只是讓你覺察自己的行為模式。
                </p>
                <button style={primaryBtn} onClick={handleStart}>開始測驗</button>
            </div>
        );
    }

    if (phase === 'playing' && !currentQuestion) {
        return (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
                {error ? (
                    <>
                        <p style={{ color: '#dc2626', marginBottom: '20px' }}>{error}</p>
                        <button style={primaryBtn} onClick={handleStart}>重新開始</button>
                    </>
                ) : (
                    <><div style={{ fontSize: '36px', marginBottom: '12px' }}>✨</div><p style={{ color: '#666' }}>AI 正在生成第 {answers.length + 1} 題⋯⋯</p></>
                )}
            </div>
        );
    }

    if (phase === 'evaluating') {
        return (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <div style={{ fontSize: '36px', marginBottom: '12px' }}>📊</div>
                <p style={{ color: '#666' }}>正在分析你的選擇，生成專屬報告⋯⋯</p>
            </div>
        );
    }

    if (phase === 'result' && evaluation) {
        const center = 100;
        const radius = 70;
        const traits = ['力量', '適應力', '思考力', '安全感', '好奇心'] as const;

        const getPoint = (index: number, scale: number) => {
            const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
            return {
                x: center + Math.cos(angle) * radius * scale,
                y: center + Math.sin(angle) * radius * scale,
            };
        };

        const dataPoints = traits.map((t, i) => {
            const score = evaluation.scores[t] || 0;
            return getPoint(i, score / 100);
        });
        const polygonStr = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

        return (
            <div>
                <h2 style={{ textAlign: 'center', marginTop: 0, marginBottom: '8px' }}>你的專屬自我認識報告</h2>
                <p style={{ textAlign: 'center', color: '#666', fontSize: '14px', marginBottom: '32px' }}>
                    此結果僅供自我認識參考，非心理診斷工具。
                </p>

                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    {/* 左側：五大特質雷達圖 */}
                    <div style={card}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '16px' }}>五大特質傾向</h3>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <svg width="200" height="200" viewBox="0 0 200 200">
                                {[0.2, 0.4, 0.6, 0.8, 1].map(scale => (
                                    <polygon
                                        key={scale}
                                        points={traits.map((_, i) => {
                                            const p = getPoint(i, scale);
                                            return `${p.x},${p.y}`;
                                        }).join(' ')}
                                        fill="none" stroke="#e5e7eb" strokeWidth="1"
                                    />
                                ))}
                                {traits.map((t, i) => {
                                    const p = getPoint(i, 1.2);
                                    const textAnchor = i === 0 ? 'middle' : i === 1 || i === 2 ? 'start' : 'end';
                                    return (
                                        <g key={t}>
                                            <line x1={center} y1={center} x2={getPoint(i, 1).x} y2={getPoint(i, 1).y} stroke="#e5e7eb" />
                                            <text x={p.x} y={p.y} textAnchor={textAnchor} dominantBaseline="middle" fill="#6b7280" fontSize="12">{t}</text>
                                        </g>
                                    );
                                })}
                                <polygon points={polygonStr} fill="rgba(79, 70, 229, 0.4)" stroke="#4f46e5" strokeWidth="2" />
                            </svg>
                        </div>
                        <p style={{ textAlign: 'center', marginTop: '16px', fontWeight: 600 }}>
                            代表特質：{evaluation.traits.join('、')}
                        </p>
                    </div>

                    {/* 右側：情緒與壓力長條圖 */}
                    <div style={card}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '16px' }}>情緒與壓力狀態</h3>
                        <div style={{ height: '180px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderBottom: '1px solid #d1d5db', paddingBottom: '8px', paddingTop: '20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%' }}>
                                <span style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>{evaluation.emotion}</span>
                                <div style={{ width: '100%', backgroundColor: '#86efac', height: `${evaluation.emotion}%`, minHeight: '4px', borderRadius: '4px 4px 0 0', transition: 'height 0.5s' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%' }}>
                                <span style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>{evaluation.stress}</span>
                                <div style={{ width: '100%', backgroundColor: '#86efac', height: `${evaluation.stress}%`, minHeight: '4px', borderRadius: '4px 4px 0 0', transition: 'height 0.5s' }} />
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '8px', fontSize: '14px', color: '#4b5563' }}>
                            <span>情緒溫度</span>
                            <span>壓力指數</span>
                        </div>
                        <p style={{ marginTop: '24px', lineHeight: 1.6, fontWeight: 600, textAlign: 'center' }}>
                            {evaluation.summary}
                        </p>
                    </div>
                </div>

                {/* 🌟 新增：獎勵提示區塊 */}
                <div style={{
                    marginTop: '30px',
                    padding: '16px',
                    background: '#FFF8DC',
                    border: '2px dashed #FFD700',
                    borderRadius: '12px',
                    textAlign: 'center',
                    maxWidth: '400px',
                    margin: '30px auto'
                }}>
                    <h3 style={{ margin: '0 0 8px 0', color: '#B8860B', fontSize: '18px' }}>
                        🎉 恭喜完成測驗！
                    </h3>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                        你獲得了 <strong style={{ color: '#FF9800', fontSize: '18px' }}>2 顆星 🌟</strong><br />
                        可以前往「星星商店」佈置你的頭像與勳章。
                    </p>
                </div>

                <div style={{ textAlign: 'center', marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '12px' }}>
                    <button style={ghostBtn} onClick={handleStart} disabled={isSaving}>
                        再測一次
                    </button>
                    <button
                        style={{
                            ...primaryBtn,
                            backgroundColor: isSaving ? '#9ca3af' : '#4f46e5',
                            cursor: isSaving ? 'not-allowed' : 'pointer'
                        }}
                        onClick={handleFinish}
                        disabled={isSaving}
                    >
                        {isSaving ? '正在保存你的專屬獎勵...' : '完成並返回'}
                    </button>
                </div>
            </div>
        );
    }

    // playing 且 currentQuestion 有值
    const progress = (answers.length / TOTAL_QUESTIONS) * 100;
    return (
        <div>
            <div style={{ marginBottom: '10px', fontSize: '13px', color: '#9ca3af' }}>
                第 {answers.length + 1} / {TOTAL_QUESTIONS} 題
            </div>
            <div style={{ height: '6px', backgroundColor: '#e5e7eb', borderRadius: '3px', marginBottom: '24px' }}>
                <div style={{ height: '100%', width: `${progress}%`, backgroundColor: '#4f46e5', borderRadius: '3px', transition: 'width .3s' }} />
            </div>

            <h3 style={{ margin: '0 0 20px', lineHeight: 1.6, fontSize: '18px' }}>{currentQuestion?.question}</h3>

            <div>
                {currentQuestion?.options.map((opt, i) => {
                    const displayText = opt.replace(/^\[[^\]]+\]\s*/, '');
                    return (
                        <button key={`${i}-${opt}`} style={optionBtn(selected === i)} onClick={() => setSelected(i)} disabled={regenerating}>
                            {displayText}
                        </button>
                    );
                })}
            </div>

            {error && <p style={{ color: '#dc2626', fontSize: '14px', marginTop: '12px' }}>{error}</p>}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button style={{ ...ghostBtn, opacity: regenerating ? 0.5 : 1, cursor: regenerating ? 'not-allowed' : 'pointer' }} onClick={handleRegenerate} disabled={regenerating}>
                        {regenerating ? '重新生成中⋯⋯' : '🔄 換一組選項'}
                    </button>
                    {currentQuestion?.source === 'fallback' && <span style={{ fontSize: '12px', color: '#9ca3af' }}>離線題庫</span>}
                </div>

                <button
                    style={{ ...primaryBtn, backgroundColor: selected === null ? '#c7d2fe' : '#4f46e5', cursor: selected === null ? 'not-allowed' : 'pointer' }}
                    onClick={handleNext}
                    disabled={selected === null}
                >
                    {answers.length + 1 >= TOTAL_QUESTIONS ? '看結果' : '下一題'}
                </button>
            </div>
        </div>
    );
}