// client/src/games/mindEscape/data/feedback.ts
import type { ChoiceRecord, FeedbackLayer } from '../types';

// ✅ 將所有標記映射到五大特質
const markerToTrait: Record<string, string[]> = {
    'action': ['力量'],
    'observe': ['安全感'],
    'analyze': ['思考力'],
    'direct': ['力量', '適應力'],
    'space': ['好奇心'],
    'introspect': ['思考力'],
    'confront': ['力量'],
    'bear': ['思考力', '安全感'],
    'seekHelp': ['適應力', '好奇心'],
    'adapt': ['適應力', '好奇心'],
    'accept': ['安全感'],
    'suppress': ['思考力'],
    'persist': ['力量'],
    'regulate': ['安全感', '適應力'],
    // avoid (逃避型) 不列入任何特質，僅影響情緒與壓力狀態
};

export function analyzeChoices(choices: ChoiceRecord[]) {
    const total = choices.length || 1;

    // 1. 初始化五大特質分數
    const traitCounts: Record<string, number> = {
        '力量': 0, '思考力': 0, '好奇心': 0, '安全感': 0, '適應力': 0
    };

    // 2. 計算特質出現次數
    choices.forEach(c => {
        const traits = markerToTrait[c.marker];
        if (traits) {
            traits.forEach(t => {
                traitCounts[t] += 1;
            });
        }
    });

    // 3. 轉換為 0-100 的分數 (雷達圖用)
    const radarData = Object.entries(traitCounts).map(([trait, count]) => {
        return {
            subject: trait,
            A: Math.max(20, Math.round((count / total) * 100)), // 最低給 20 分，避免圖形過小
            fullMark: 100
        };
    });

    // 4. 排序取得前兩名特質
    const sortedTraits = [...radarData].sort((a, b) => b.A - a.A);
    const topTraits = sortedTraits.slice(0, 2).map(t => t.subject);

    // 5. 計算情緒與壓力狀態
    // 正向標記：有助於情緒穩定的選擇
    const positiveMarkers = ['observe', 'regulate', 'accept', 'adapt', 'space', 'seekHelp'];
    const positiveCount = choices.filter(c => positiveMarkers.includes(c.marker)).length;
    const emotionScore = Math.round((positiveCount / total) * 100);

    // 高壓力標記：會增加壓力指數的選擇
    const stressMarkers = ['action', 'confront', 'persist', 'suppress', 'avoid'];
    const stressCount = choices.filter(c => stressMarkers.includes(c.marker)).length;

    let stressLevel = 'LOW';
    if (stressCount >= 5) stressLevel = 'HIGH';
    else if (stressCount >= 2) stressLevel = 'MEDIUM';

    const stressValue = stressLevel === 'HIGH' ? 90 : stressLevel === 'MEDIUM' ? 60 : 30;

    // 6. 準備長條圖資料
    const barData = [
        { name: '情緒溫度', value: emotionScore },
        { name: '壓力指數', value: stressValue },
    ];

    // 7. 產生摘要文字
    const summaryText = `你的主要特質是「${topTraits.join('、')}」。在面對情境時，你傾向用這些方式來應對。`;

    return {
        radarData,
        barData,
        topTraits,
        emotionScore,
        stressLevel,
        summaryText,
        disclaimer: '此結果僅供自我認識參考，非心理診斷工具。'
    };
}

// 報告頁／遊戲內摘要卡使用
export function getReportData(choices: ChoiceRecord[]) {
    return analyzeChoices(choices);
}

// 儲存到後端的報告使用
export function getMindEscapeResult(choices: ChoiceRecord[]) {
    return analyzeChoices(choices);
}

// 文字回饋步驟使用
export function buildFeedback(choices: ChoiceRecord[]): FeedbackLayer {
    const report = analyzeChoices(choices);
    const topTraitsStr = report.topTraits.join('、');

    return {
        pattern: `你的選擇地圖顯示，你的主要特質是「${topTraitsStr}」。\n` +
            `這代表在面對壓力與人際情境時，你傾向用這些方式來回應。`,
        reminder: `這只是一次選擇的縮影，並不代表你的全部。` +
            `${report.stressLevel === 'HIGH' ? '這次的壓力指數偏高，記得給自己一些喘息的空間。' : '留意自己在不同情境下，是否也有其他回應的可能。'}`,
        questions: [
            '哪一個選擇最像平時的你？',
            '哪一個選擇，其實是你當下勉強自己做的？',
            '如果重新選一次，你最想改變哪一個決定？',
        ],
        takeaway: '選擇沒有標準答案，重要的是你看見了自己怎麼做決定。',
    };
}