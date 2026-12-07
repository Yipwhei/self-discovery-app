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
        // ✅ 新增接收圖表數據的欄位
        radarData?: RadarPoint[];
        barData?: BarPoint[];
        emotionScore?: number;
        summaryText?: string;
    };
    mindEscape?: MindEscapeResult;
    elevatorButtons?: { choice: string };
};

const ANIMAL_LABEL: Record<string, string> = {
    lion: '力量與領導',
    turtle: '安全感與慢活',
    chameleon: '適應與社交',
    monkey: '玩樂與好奇',
    owl: '思考與觀察',
};

// 對應雷達圖的五個維度
const DIMENSION_MAP = [
    { key: 'lion', label: '力量' },
    { key: 'chameleon', label: '適應力' },
    { key: 'turtle', label: '安全感' },
    { key: 'monkey', label: '好奇心' },
    { key: 'owl', label: '思考力' }
];

export function generateReport(results: GameResults) {
    const mind = results.mindEscape;
    const animal = results.animalIsland;
    const thermometer = results.emotionThermometer;

    // 1. 動物島摘要與特質
    const wantOrder = animal?.wantOrder ?? animal?.order ?? [];
    const topAnimal = wantOrder[0];
    const animalTopTraits = wantOrder
        .slice(0, 2)
        .map(k => ANIMAL_LABEL[k])
        .filter(Boolean);

    // 2. 初始化圖表變數
    let emotionScore = 0;
    let stressLevel = 'LOW';
    let radarData: RadarPoint[] | undefined = undefined;
    let barData: BarPoint[] | undefined = undefined;
    let summaryText = '';

    // 3. 根據「有玩過的遊戲」產生對應的圖表數據
    if (mind) {
        // 優先使用密室逃脫
        emotionScore = mind.emotionScore ?? 0;
        stressLevel = mind.stressLevel ?? 'LOW';
        radarData = mind.radarData;
        barData = mind.barData;
        summaryText = mind.summaryText ?? '';
    } else if (animal) {
        // ✅ 優先使用前端傳來的圖表數據，若無則使用 Fallback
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
    } else if (thermometer) {
        // 舊版相容
        emotionScore = thermometer.score * 10;
        stressLevel = emotionScore >= 80 ? 'HIGH' : emotionScore >= 50 ? 'MEDIUM' : 'LOW';
        barData = [
            { name: '情緒溫度', value: emotionScore },
            { name: '壓力指數', value: 100 - emotionScore }
        ];
    }

    // 4. 整合特質與 MBTI
    const topTraits = mind?.topTraits?.length ? mind.topTraits : animalTopTraits;
    const personality = topTraits[0] ?? '未知';

    const ie = ['chameleon', 'monkey'].includes(topAnimal ?? '') ? 'E' : 'I';
    const tf = results.thoughtDetective?.category === 'FACT' ? 'T' : 'F';
    const mbtiTendency = `${ie}__${tf}_`;

    if (!summaryText) {
        summaryText = `你的主要特質是「${topTraits.join('、') || '未知'}」。`;
    }

    // 5. 回傳整合報告
    return {
        // 頂層摘要（供 HistoryPage 顯示）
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

        // 頂層圖表數據（供 ReportPage 顯示）
        radarData,
        barData,
        summaryText,

        // 分支：各自遊戲的完整詳細資料
        mindEscape: mind ? {
            emotionScore: mind.emotionScore,
            stressLevel: mind.stressLevel,
            topTraits: mind.topTraits,
            summaryText: mind.summaryText,
            radarData: mind.radarData,
            barData: mind.barData,
        } : undefined,

        animalIsland: animal ? {
            scenario: animal.scenario,
            wantOrder,
            avoidOrder: animal.avoidOrder ?? [],
            placement: animal.placement ?? {},
            selfMark: animal.selfMark ?? {},
            events: animal.events ?? [],
            dialogue: animal.dialogue,
            reflection: animal.reflection,
            topAnimal,
            topAnimalName: topAnimal ? ANIMAL_LABEL[topAnimal] : undefined,
            topTraits: animalTopTraits,
            // 把圖表數據也保存進分支中
            radarData,
            barData,
            summaryText,
        } : undefined,
    };
}