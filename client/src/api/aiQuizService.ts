// src/services/aiQuizService.ts

export interface QuizQuestion {
    question: string;
    options: string[];
    source: 'ai' | 'fallback';
}

export interface AnswerRecord {
    question: string;
    chosen: string;
    trait?: string; // 新增：記錄選擇的特質
}

export interface GenerateQuestionParams {
    index: number;
    total: number;
    history: AnswerRecord[];
    askedQuestions: string[];
}

const env = ((import.meta as any).env ?? {}) as Record<string, string | undefined>;
const API_BASE = env.VITE_AI_API_BASE;

async function callAI(endpoint: string, body: Record<string, unknown>): Promise<any> {
    if (!API_BASE) throw new Error('NO_API_BASE');
    const res = await fetch(`${API_BASE.replace(/\/$/, '')}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`AI 服務回應 ${res.status}`);
    return res.json();
}

function toOptionList(input: unknown): string[] | null {
    if (!Array.isArray(input)) return null;
    const options = input.filter((o): o is string => typeof o === 'string' && o.trim().length > 0).map((o) => o.trim());
    return options.length >= 4 ? options.slice(0, 4) : null;
}

function normalizeQuestion(raw: any): QuizQuestion | null {
    if (!raw || typeof raw.question !== 'string' || !raw.question.trim()) return null;
    const options = toOptionList(raw.options);
    if (!options) return null;
    return { question: raw.question.trim(), options, source: 'ai' };
}

/* ============ 本地題庫（加上特質標籤） ============ */
interface FallbackItem {
    question: string;
    options: string[];
    altOptions: string[];
}

const FALLBACK_QUESTIONS: FallbackItem[] = [
    {
        question: '當你遇到一個完全沒碰過的問題時，你的第一反應是什麼？',
        options: ['[思考力] 先上網找資料，搞清楚來龍去脈', '[適應力] 直接動手試，邊做邊修正', '[力量] 問身邊有經驗的人怎麼做', '[安全感] 先放著，等思緒沉澱再說'],
        altOptions: ['[思考力] 拆解問題，列出所有可能的解法', '[適應力] 找個人一起討論，邊聊邊釐清', '[安全感] 先回想以前有沒有類似經驗', '[好奇心] 憑直覺挑一個方向先衝'],
    },
    {
        question: '朋友臨時取消了你期待很久的約，你會怎麼反應？',
        options: ['[力量] 直接問他原因，把話說清楚', '[安全感] 說沒關係，但心裡默默記一筆', '[適應力] 立刻找別人補上這個空檔', '[思考力] 一個人去做原本想做的事'],
        altOptions: ['[力量] 表達失望，讓對方知道你的感受', '[安全感] 表面接受，回家自己消化情緒', '[適應力] 改成自己一個人去，反而輕鬆', '[思考力] 滑手機轉移注意力，不去想它'],
    },
    {
        question: '在一場聚會裡，你多半處於什麼狀態？',
        options: ['[力量] 主動開啟話題，串起大家', '[好奇心] 一對一深聊，避開大群人', '[思考力] 觀察全場，偶爾插幾句話', '[安全感] 找個角落，跟熟的人待在一起'],
        altOptions: ['[力量] 到處走動，認識新面孔', '[好奇心] 跟兩三個熟人聊到最後', '[適應力] 幫忙張羅吃的喝的，讓自己有事情做', '[安全感] 提早離開，把能量留給自己'],
    },
    {
        question: '當你被交付一個沒有明確標準的任務，你會？',
        options: ['[思考力] 先訂出自己的一套標準再開工', '[適應力] 找主管或夥伴確認期待', '[安全感] 先做出一個雛形，再請人給意見', '[好奇心] 邊做邊看，做到哪算到哪'],
        altOptions: ['[思考力] 把大目標拆成小步驟，逐一擊破', '[適應力] 參考過去類似的案子怎麼做', '[安全感] 先問清楚「怎樣算做好」', '[好奇心] 先做最有趣的部分，剩下的再說'],
    },
    {
        question: '壓力大到快撐不住時，你通常怎麼做？',
        options: ['[安全感] 找人說出來，講完就舒服一點', '[適應力] 運動或做家事，讓身體累一點', '[思考力] 躲起來，什麼都不做', '[力量] 繼續硬撐，把事情做完再說'],
        altOptions: ['[安全感] 寫下來，把腦子裡的東西倒出來', '[適應力] 出門走走，換個環境', '[思考力] 大吃一頓或買點東西犒賞自己', '[力量] 找人抱怨，把情緒倒給信任的人'],
    },
    {
        question: '你怎麼面對「做錯決定」這件事？',
        options: ['[思考力] 立刻檢討，找出哪一步出了問題', '[適應力] 先接受，告訴自己下次會更好', '[安全感] 反覆回想，久久無法放下', '[好奇心] 趕快做點別的事蓋過去'],
        altOptions: ['[思考力] 找人討論，聽聽別人的看法', '[適應力] 記錄下來，當成之後的參考', '[安全感] 告訴自己「當時的我已經盡力了」', '[好奇心] 避免再碰類似的事，減少風險'],
    },
    {
        question: '當你和別人的意見不同，你會？',
        options: ['[力量] 直接說出自己的想法，據理力爭', '[思考力] 先聽完對方，再決定要不要讓步', '[安全感] 表面順從，心裡保留自己的看法', '[好奇心] 避開衝突，轉移話題'],
        altOptions: ['[力量] 找第三個人來評評理', '[思考力] 把雙方的理由列出來比較', '[安全感] 先擱著，等氣氛緩和再說', '[適應力] 各退一步，找個折衷方案'],
    },
    {
        question: '如果可以重新安排你的一天，你最想改變什麼？',
        options: ['[安全感] 多留一點時間給自己', '[力量] 把該做的事早點做完', '[好奇心] 多跟重要的人相處', '[適應力] 什麼都不改，現在這樣就好'],
        altOptions: ['[安全感] 少滑一點手機', '[力量] 早一點睡', '[好奇心] 做一件一直想做卻沒做的事', '[適應力] 把行程排鬆一點'],
    },
];

function fallbackQuestion(params: GenerateQuestionParams): QuizQuestion {
    const asked = new Set(params.askedQuestions);
    const remaining = FALLBACK_QUESTIONS.filter((q) => !asked.has(q.question));
    const pool = remaining.length > 0 ? remaining : FALLBACK_QUESTIONS;
    const item = pool[params.index % pool.length];
    return { question: item.question, options: [...item.options], source: 'fallback' };
}

/* ============ 對外 API ============ */
export async function generateQuestion(params: GenerateQuestionParams): Promise<QuizQuestion> {
    try {
        const raw = await callAI('/ai-quiz', {
            mode: 'question', index: params.index, total: params.total,
            askedQuestions: params.askedQuestions, history: params.history,
        });
        const question = normalizeQuestion(raw);
        if (question) return question;
        throw new Error('AI 回傳格式不符');
    } catch (err) {
        console.warn('[aiQuiz] 改用本地題庫：', err);
        return fallbackQuestion(params);
    }
}

export async function regenerateOptions(question: string): Promise<string[]> {
    try {
        const raw = await callAI('/ai-quiz', { mode: 'options', question });
        const options = toOptionList(raw?.options);
        if (options) return options;
        throw new Error('AI 回傳格式不符');
    } catch (err) {
        console.warn('[aiQuiz] 改用本地備用選項：', err);
        const item = FALLBACK_QUESTIONS.find((q) => q.question === question);
        return [...(item ?? FALLBACK_QUESTIONS[0]).altOptions];
    }
}

/* ============ 本地計算結果 API ============ */
export interface EvaluationResult {
    scores: { 力量: number; 適應力: number; 思考力: number; 安全感: number; 好奇心: number; };
    emotion: number;
    stress: number;
    traits: string[];
    summary: string;
}

export function calculateResult(answers: AnswerRecord[]): EvaluationResult {
    const allTraits = ['力量', '適應力', '思考力', '安全感', '好奇心'] as const;
    const scores: Record<string, number> = { 力量: 0, 適應力: 0, 思考力: 0, 安全感: 0, 好奇心: 0 };

    // 累加特質分數
    answers.forEach(ans => {
        if (ans.trait && scores[ans.trait] !== undefined) {
            scores[ans.trait] += 1;
        } else {
            const fallbackTrait = allTraits[Math.floor(Math.random() * allTraits.length)];
            scores[fallbackTrait] += 1;
        }
    });

    const total = answers.length || 8;
    const finalScores: any = {};

    // 轉換為百分制，並加入小幅隨機波動 (讓雷達圖更自然)
    allTraits.forEach(t => {
        const base = (scores[t] / total) * 100;
        const adjusted = Math.round(base + (Math.random() * 20 - 10));
        finalScores[t] = Math.min(100, Math.max(10, adjusted));
    });

    // 找出前兩名
    const sorted = [...allTraits].sort((a, b) => finalScores[b] - finalScores[a]);
    const traits = [sorted[0], sorted[1]];

    // 情緒計算：安全感、適應力、好奇心 越高越好
    const emotionBase = (finalScores['安全感'] + finalScores['適應力'] + finalScores['好奇心']) / 3;
    const emotion = Math.min(100, Math.max(10, Math.round(emotionBase + (Math.random() * 10 - 5))));

    // 壓力計算：與情緒反比，力量與思考力也會帶來壓力
    const stressBase = 100 - emotion + (finalScores['力量'] * 0.2);
    const stress = Math.min(100, Math.max(10, Math.round(stressBase)));

    const summary = `你的主要特質是「${traits[0]}、${traits[1]}」。在面對情境時，你傾向用這些方式來應對。這份結果顯示你在情緒與壓力的平衡上，有著自己的節奏。`;

    return { scores: finalScores, emotion, stress, traits, summary };
}