// aiserver/index.js
import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const LM_BASE_URL = process.env.LM_STUDIO_BASE_URL || 'http://localhost:1235/v1';
const LM_API_KEY = process.env.LM_STUDIO_API_KEY || 'lm-studio';
const LM_MODEL = process.env.LM_STUDIO_MODEL || 'nvidia-nemotron-3.5-bolt-e4b';

const client = new OpenAI({ baseURL: LM_BASE_URL, apiKey: LM_API_KEY });

/* ============ Prompt（強制要求加上特質標籤） ============ */
const SYSTEM_PROMPT = `你是心理測驗出題機器。規則：
- 一次只出「一題」中文單選題，4 個選項。
- 題目貼近日常、不評價、不貼標籤。
- 4 個選項代表不同的反應傾向，沒有正確答案。
- ⚠️ 每個選項前面必須加上對應的特質標籤，從【力量】、【適應力】、【思考力】、【安全感】、【好奇心】中挑選，每個選項標籤不能重複。
- ⚠️ 必須嚴格輸出合法的 JSON 物件，不要任何說明。

範例輸出：
{"question":"臨時被取消期待已久的約，你會怎麼做？","options":["[力量] 直接問對方原因","[適應力] 說沒關係但心裡記一筆","[思考力] 立刻找別人補空檔","[安全感] 一個人去做原本的事"]}`;

/* ============ 容錯與修復 JSON 解析 ============ */
function extractJson(text) {
    if (!text || !text.trim()) throw new Error('空回應');
    try { return JSON.parse(text); } catch { }
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) {
        try { return JSON.parse(fenced[1].trim()); } catch { }
    }
    const start = text.indexOf('{');
    if (start !== -1) {
        const end = text.lastIndexOf('}');
        if (end > start) {
            try { return JSON.parse(text.slice(start, end + 1)); } catch { }
        }
        let partial = text.slice(start).trim();
        const quoteCount = (partial.match(/"/g) || []).length;
        if (quoteCount % 2 !== 0) partial += '"';
        if (partial.includes('"options":[') && !partial.includes(']')) partial += ']';
        if (!partial.endsWith('}')) partial += '}';
        try { return JSON.parse(partial); } catch { }
    }
    throw new Error(`無法解析 JSON：${text.slice(0, 120)}`);
}

/* ============ 驗證 + 清理 + 補齊標籤 ============ */
function cleanOptions(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
        .filter((o) => typeof o === 'string' && o.trim())
        .map((o) => o.trim().replace(/^[A-Da-d][.、:：)）]\s*/, '').replace(/^[-*•]\s*/, ''))
        .filter((o) => o.length > 0 && o.length <= 50);
}

function injectTraits(options) {
    const traits = ['力量', '適應力', '思考力', '安全感', '好奇心'];
    // 如果 AI 已經有給標籤就保留，沒給的就隨機補
    return options.map((opt, i) => {
        if (/^\[[^\]]+\]/.test(opt)) return opt;
        const trait = traits[i % traits.length];
        return `[${trait}] ${opt}`;
    });
}

function sanitizeQuestion(raw) {
    if (!raw || typeof raw.question !== 'string') return null;
    const q = raw.question.trim();
    if (!q || q.length > 80) return null;
    let opts = cleanOptions(raw.options);
    if (opts.length < 4) return null;
    opts = injectTraits(opts);
    return { question: q, options: opts.slice(0, 4) };
}

function sanitizeOptions(raw) {
    let opts = cleanOptions(raw?.options);
    if (opts.length < 4) return null;
    opts = injectTraits(opts);
    return opts.slice(0, 4);
}

/* ============ 呼叫 + 重試 ============ */
async function chatJson(userPrompt, { retries = 2, max_tokens = 1000 } = {}) {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const completion = await client.chat.completions.create({
                model: LM_MODEL,
                temperature: 0.7,
                max_tokens: max_tokens,
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userPrompt },
                ],
            });
            const text = completion.choices?.[0]?.message?.content ?? '';
            return extractJson(text);
        } catch (err) {
            lastErr = err;
            console.warn(`[ai-quiz] attempt ${attempt + 1} 失敗：`, err.message);
        }
    }
    throw lastErr ?? new Error('AI 生成失敗');
}

/* ============ 路由 ============ */
app.post('/ai-quiz', async (req, res) => {
    try {
        const { mode, question, index = 0, total = 8, askedQuestions = [], history = [] } = req.body ?? {};

        let userPrompt;
        if (mode === 'options') {
            if (typeof question !== 'string' || !question.trim()) {
                return res.status(400).json({ error: '缺少 question' });
            }
            userPrompt = `題目：「${question}」
使用者不喜歡目前的選項。請重新給「4 個不同」的選項，涵蓋不同反應傾向。
每個選項前必須加上【力量】、【適應力】、【思考力】、【安全感】或【好奇心】的標籤。
只輸出 JSON：{"options":["[標籤] 選項","[標籤] 選項","[標籤] 選項","[標籤] 選項"]}`;
        } else {
            const asked = askedQuestions.map((q) => `- ${q}`).join('\n') || '（無）';
            const past = history.map((h, i) => `${i + 1}. ${h.question} → ${h.chosen}`).join('\n') || '（無）';

            userPrompt = `產生第 ${index + 1}/${total} 題。
已問過（不要重複）：
${asked}
先前選擇（僅供參考）：
${past}

條件：題目 ≤ 40 字、恰好 4 個選項、每個 ≤ 30 字。每個選項前加上對應的【特質】標籤。
只輸出 JSON：{"question":"...","options":["[力量] ...","[適應力] ...","[思考力] ...","[安全感] ..."]}`;
        }

        const raw = await chatJson(userPrompt);

        if (mode === 'options') {
            const options = sanitizeOptions(raw);
            if (!options) return res.status(502).json({ error: 'AI 選項格式不符' });
            return res.json({ options });
        }

        const question0 = sanitizeQuestion(raw);
        if (!question0) return res.status(502).json({ error: 'AI 題目格式不符' });
        return res.json(question0);
    } catch (err) {
        console.error('[ai-quiz] error:', err);
        res.status(500).json({ error: err.message || 'AI 生成失敗' });
    }
});

// 已移除 /ai-quiz/evaluate 路由

/* ============ 健康檢查 ============ */
app.get('/health', async (_req, res) => {
    try {
        const r = await fetch(`${LM_BASE_URL}/models`);
        const data = await r.json();
        res.json({ ok: true, baseURL: LM_BASE_URL, model: LM_MODEL, availableModels: data?.data?.map((m) => m.id) ?? [] });
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message });
    }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
    console.log(`AI server → http://localhost:${PORT}`);
    console.log(`LM Studio  → ${LM_BASE_URL} (model: ${LM_MODEL})`);
});