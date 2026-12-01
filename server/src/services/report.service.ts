// server/src/services/report.service.ts

type GameResults = {
    emotionThermometer?: { score: number; color: string; reason?: string };
    thoughtDetective?: { category: 'FACT' | 'GUESS' | 'JUDGMENT'; thought: string };
    animalIsland?: { order: string[] };
    elevatorButtons?: { choice: string };
};

export function generateReport(results: GameResults) {
    // 1. 情緒與壓力分析
    const emotionScore = results.emotionThermometer?.score || 0;
    let stressLevel = 'LOW';
    if (emotionScore >= 8) stressLevel = 'HIGH';
    else if (emotionScore >= 5) stressLevel = 'MEDIUM';

    // 2. 性格特質分析 (根據動物島第一名)
    let personality = '未知';
    const topAnimal = results.animalIsland?.order?.[0];
    const animalMap: Record<string, string> = {
        lion: '力量與領導',
        turtle: '安全感與慢活',
        chameleon: '適應與社交',
        monkey: '玩樂與好奇',
        owl: '思考與觀察',
    };
    if (topAnimal) personality = animalMap[topAnimal];

    // 3. MBTI 傾向推估 (簡易邏輯示範)
    // E/I: 選變色龍或猴子偏 E，選烏龜或貓頭鷹偏 I
    // T/F: 念頭偵探選「評價」偏 F，選「事實」偏 T
    let ie = ['chameleon', 'monkey'].includes(topAnimal || '') ? 'E' : 'I';
    let tf = results.thoughtDetective?.category === 'FACT' ? 'T' : 'F';
    let mbtiTendency = `${ie}__${tf}_`; // 僅作示範，其餘留空

    // 回傳整合報告 JSON
    return {
        emotion: {
            score: emotionScore,
            color: results.emotionThermometer?.color,
        },
        stressLevel,
        distress: stressLevel === 'HIGH' ? '明顯' : '輕微', // 簡化示範
        personality,
        mbtiTendency,
        disclaimer: '此結果僅供自我認識參考，非心理診斷工具。',
    };
}