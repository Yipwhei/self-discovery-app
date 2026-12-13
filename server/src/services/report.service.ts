// server/src/services/report.service.ts

type RadarPoint = { subject: string; A: number; fullMark?: number };
type BarPoint = { name: string; value: number };

type MindEscapeResult = {
    emotionScore?: number;
    stressLevel?: string;
    topTraits?: string[];
    summaryText?: string;
    radarData?: RadarPoint[];
    barData?: BarPoint[];
    disclaimer?: string;
};

type AiQuizAnswer = { question: string; chosen: string; trait?: string };

type AiQuizPayload =
    | AiQuizAnswer[]
    | { answers?: AiQuizAnswer[]; evaluation?: unknown };

type GameResults = {
    emotionThermometer?: { score: number; color: string; reason?: string };
    thoughtDetective?: { category: 'FACT' | 'GUESS' | 'JUDGMENT'; thought: string };
    animalIsland?: {
        scenario?: string;
        wantOrder?: string[];
        avoidOrder?: string[];
        placement?: Record<string, string>;
        selfMark?: Record<string, string>;
        events?: any[];
        dialogue?: { animal: string; line: string };
        reflection?: { text?: string; gapChoice?: string };
        order?: string[];
        radarData?: RadarPoint[];
        barData?: BarPoint[];
        emotionScore?: number;
        summaryText?: string;
    };
    mindEscape?: MindEscapeResult;
    elevatorButtons?: { choice: string };
    aiQuiz?: AiQuizPayload;
    clutterRoom?: {
        timeSpent: number;
        placedCount: number;
        topTraits?: string[];
        summaryText?: string;
        radarData?: RadarPoint[];
        barData?: BarPoint[];
    };
};

const ANIMAL_LABEL: Record<string, string> = {
    lion: '力量與領導',
    turtle: '安全感與慢活',
    chameleon: '適應與社交',
    monkey: '玩樂與好奇',
    owl: '思考與觀察',
};

const DIMENSION_MAP = [
    { key: 'lion', label: '力量' },
    { key: 'chameleon', label: '適應力' },
    { key: 'turtle', label: '安全感' },
    { key: 'monkey', label: '好奇心' },
    { key: 'owl', label: '思考力' }
];

function normalizeAiQuiz(raw: any): AiQuizAnswer[] {
    if (!raw) return [];
    // 情況1：直接是陣列
    if (Array.isArray(raw)) return raw;
    // 情況2：是物件，裡面有 answers 陣列 (例如 { answers: [...] })
    if (raw.answers && Array.isArray(raw.answers)) return raw.answers;
    // 情況3：是物件，但包在 aiQuiz 裡面 (例如 { aiQuiz: [...] })
    if (raw.aiQuiz && Array.isArray(raw.aiQuiz)) return raw.aiQuiz;
    return [];
}

function calculateAiQuizResult(answers: AiQuizAnswer[]) {
    const allTraits = ['力量', '適應力', '思考力', '安全感', '好奇心'] as const;
    const scores: Record<string, number> = { 力量: 0, 適應力: 0, 思考力: 0, 安全感: 0, 好奇心: 0 };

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

    allTraits.forEach(t => {
        const base = (scores[t] / total) * 100;
        finalScores[t] = Math.min(100, Math.max(10, Math.round(base)));
    });

    const sorted = [...allTraits].sort((a, b) => finalScores[b] - finalScores[a]);
    const traits = [sorted[0], sorted[1]];

    const emotionBase = (finalScores['安全感'] + finalScores['適應力'] + finalScores['好奇心']) / 3;
    const emotion = Math.min(100, Math.max(10, Math.round(emotionBase)));

    const stressBase = 100 - emotion + (finalScores['力量'] * 0.2);
    const stress = Math.min(100, Math.max(10, Math.round(stressBase)));

    const summary = `你的主要特質是「${traits[0]}、${traits[1]}」。在面對情境時，你傾向用這些方式來應對。這份結果顯示你在情緒與壓力的平衡上，有著自己的節奏。`;

    return { scores: finalScores, emotion, stress, traits, summary };
}

export function generateReport(results: GameResults) {
    // 🌟 排除問題用 Log，觀察後端到底收到什麼
    console.log('--- 生成報告中 ---');
    console.log('收到的 results:', JSON.stringify(results));

    const mind = results.mindEscape;
    const animal = results.animalIsland;
    const thermometer = results.emotionThermometer;

    // 🌟 使用終極容錯提取法
    const aiQuizAnswers = normalizeAiQuiz(results.aiQuiz);
    console.log('解析到的 AI 測驗答案數量:', aiQuizAnswers.length);

    const wantOrder = animal?.wantOrder ?? animal?.order ?? [];
    const topAnimal = wantOrder[0];
    const animalTopTraits = wantOrder
        .slice(0, 2)
        .map(k => ANIMAL_LABEL[k])
        .filter(Boolean);

    let emotionScore = 0;
    let stressLevel = 'LOW';
    let radarData: RadarPoint[] | undefined = undefined;
    let barData: BarPoint[] | undefined = undefined;
    let summaryText = '';

    const aiQuizEval = aiQuizAnswers.length > 0 ? calculateAiQuizResult(aiQuizAnswers) : null;
    const aiQuizTopTraits = aiQuizEval ? aiQuizEval.traits : [];

    if (mind) {
        emotionScore = mind.emotionScore ?? 0;
        stressLevel = mind.stressLevel ?? 'LOW';
        radarData = mind.radarData;
        barData = mind.barData;
        summaryText = mind.summaryText ?? '';
    } else if (results.clutterRoom) {
        summaryText = results.clutterRoom.summaryText || '你的整理風格報告';
        radarData = results.clutterRoom.radarData;
        barData = results.clutterRoom.barData;
    } else if (animal) {
        emotionScore = animal.emotionScore ?? 65;
        stressLevel = 'LOW';
        summaryText = animal.summaryText ?? `你的主要特質是「${animalTopTraits.join('、') || '未知'}」。`;
        radarData = animal.radarData ?? DIMENSION_MAP.map(dim => {
            const index = wantOrder.indexOf(dim.key);
            const score = index === -1 ? 20 : Math.max(20, 100 - index * 20);
            return { subject: dim.label, A: score, fullMark: 100 };
        });
        barData = animal.barData ?? [
            { name: '情緒溫度', value: 65 },
            { name: '壓力指數', value: 35 }
        ];
    } else if (aiQuizEval) {
        // 🌟 確保圖表有值並存入
        emotionScore = aiQuizEval.emotion;
        stressLevel = aiQuizEval.stress > 70 ? 'HIGH' : aiQuizEval.stress > 40 ? 'MEDIUM' : 'LOW';
        summaryText = aiQuizEval.summary;
        radarData = [
            { subject: '力量', A: aiQuizEval.scores['力量'], fullMark: 100 },
            { subject: '適應力', A: aiQuizEval.scores['適應力'], fullMark: 100 },
            { subject: '思考力', A: aiQuizEval.scores['思考力'], fullMark: 100 },
            { subject: '安全感', A: aiQuizEval.scores['安全感'], fullMark: 100 },
            { subject: '好奇心', A: aiQuizEval.scores['好奇心'], fullMark: 100 },
        ];
        barData = [
            { name: '情緒溫度', value: aiQuizEval.emotion },
            { name: '壓力指數', value: aiQuizEval.stress }
        ];
    } else if (thermometer) {
        emotionScore = thermometer.score * 10;
        stressLevel = emotionScore >= 80 ? 'HIGH' : emotionScore >= 50 ? 'MEDIUM' : 'LOW';
        barData = [
            { name: '情緒溫度', value: emotionScore },
            { name: '壓力指數', value: 100 - emotionScore }
        ];
    }

    const topTraits = mind?.topTraits?.length
        ? mind.topTraits
        : (results.clutterRoom?.topTraits?.length
            ? results.clutterRoom.topTraits
            : (aiQuizTopTraits.length > 0 ? aiQuizTopTraits : animalTopTraits));

    const personality = topTraits[0] ?? '未知';

    const ie = ['chameleon', 'monkey'].includes(topAnimal ?? '') ? 'E' : 'I';
    const tf = results.thoughtDetective?.category === 'FACT' ? 'T' : 'F';
    const mbtiTendency = `${ie}__${tf}_`;

    if (!summaryText) {
        summaryText = `你的主要特質是「${topTraits.join('、') || '未知'}」。`;
    }

    return {
        topTraits,
        personality,
        stressLevel,
        distress: stressLevel === 'HIGH' ? '明顯' : '輕微',
        emotion: {
            score: emotionScore,
            color: thermometer?.color,
        },
        mbtiTendency,
        disclaimer: '此結果僅供自我認識參考，非心理診斷工具。',
        radarData,
        barData,
        summaryText,

        mindEscape: mind ? { ...mind } : undefined,
        animalIsland: animal ? { ...animal, topTraits: animalTopTraits } : undefined,
        clutterRoom: results.clutterRoom ? { ...results.clutterRoom } : undefined,

        // 🌟 把 AI 的圖表與文字全部打包進 aiQuiz 節點，確保資料庫能查到
        aiQuiz: aiQuizAnswers.length > 0 ? {
            answers: aiQuizAnswers,
            topTraits: aiQuizTopTraits,
            summaryText: aiQuizEval?.summary,
            radarData, // 這裡一定會有值
            barData    // 這裡一定會有值
        } : undefined,
    };
}