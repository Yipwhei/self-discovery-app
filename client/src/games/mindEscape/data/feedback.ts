// client/src/games/mindEscape/data/feedback.ts
import type { ChoiceRecord, FeedbackLayer } from '../types';

const markerToTrait: Record<string, string[]> = {
    action: ['力量'],
    observe: ['安全感'],
    analyze: ['思考力'],
    direct: ['力量', '適應力'],
    space: ['好奇心'],
    introspect: ['思考力'],
    confront: ['力量'],
    bear: ['思考力', '安全感'],
    seekHelp: ['適應力', '好奇心'],
    adapt: ['適應力', '好奇心'],
    accept: ['安全感'],
    suppress: ['思考力'],
    persist: ['力量'],
    regulate: ['安全感', '適應力'],

    // 新增 marker
    empathy: ['安全感', '適應力'],
    trust: ['安全感', '適應力'],
    strength: ['力量'],
};

export function analyzeChoices(choices: ChoiceRecord[]) {
    const total = choices.length || 1;

    const traitCounts: Record<string, number> = {
        力量: 0,
        思考力: 0,
        好奇心: 0,
        安全感: 0,
        適應力: 0,
    };

    choices.forEach((c) => {
        const traits = markerToTrait[c.marker];
        if (traits) traits.forEach((t) => { traitCounts[t] += 1; });

        if (c.storyEvent === 'saved_friend') {
            traitCounts['安全感'] += 2;
            traitCounts['適應力'] += 1;
        }
        if (c.storyEvent === 'used_violence') {
            traitCounts['力量'] += 2;
        }
    });

    const maxTraitCount = Math.max(...Object.values(traitCounts), 1);

    const radarData = Object.entries(traitCounts).map(([trait, count]) => {
        const score = Math.round((count / maxTraitCount) * 100);
        return {
            subject: trait,
            A: score,
            fullMark: 100,
        };
    });

    const sortedTraits = [...radarData].sort((a, b) => b.A - a.A);
    const topTraits = sortedTraits.filter((t) => t.A > 0).slice(0, 2).map((t) => t.subject);
    const topTraitsStr = topTraits.length > 0 ? topTraits.join('、') : '尚未明朗';

    const positiveMarkers = ['observe', 'regulate', 'accept', 'adapt', 'space', 'seekHelp', 'empathy', 'trust'];
    const positiveCount = choices.filter((c) => positiveMarkers.includes(c.marker)).length;

    let emotionScore = 50 + positiveCount * 15 - (total - positiveCount) * 5;
    emotionScore = Math.min(100, Math.max(0, emotionScore));

    const stressMarkers = ['action', 'confront', 'persist', 'suppress', 'avoid'];
    const stressCount = choices.filter((c) => stressMarkers.includes(c.marker)).length;

    let stressValue = 20 + stressCount * 20;
    stressValue = Math.min(100, stressValue);

    let stressLevel = 'LOW';
    if (stressValue >= 80) stressLevel = 'HIGH';
    else if (stressValue >= 50) stressLevel = 'MEDIUM';

    const barData = [
        { name: '情緒溫度', value: emotionScore },
        { name: '壓力指數', value: stressValue },
    ];

    const summaryText = `你的主要特質是「${topTraitsStr}」。在面對情境時，你傾向用這些方式來應對。`;

    return {
        radarData,
        barData,
        topTraits,
        emotionScore,
        stressLevel,
        stressValue,
        summaryText,
        disclaimer: '此結果僅供自我認識參考，非心理診斷工具。',
    };
}

export function getReportData(choices: ChoiceRecord[]) {
    return analyzeChoices(choices);
}

export function getMindEscapeResult(choices: ChoiceRecord[]) {
    return analyzeChoices(choices);
}

export function buildFeedback(choices: ChoiceRecord[]): FeedbackLayer {
    const report = analyzeChoices(choices);
    const topTraitsStr = report.topTraits.join('、') || '探索者';

    return {
        pattern:
            `你的選擇地圖顯示，你的主要特質是「${topTraitsStr}」。\n` +
            `這代表在面對壓力與人際情境時，你傾向用這些方式來回應。`,
        reminder:
            `這只是一次選擇的縮影，並不代表你的全部。` +
            `${report.stressLevel === 'HIGH' ? '這次的壓力指數偏高，記得給自己一些喘息的空間。' : '留意自己在不同情境下，是否也有其他回應的可能。'}`,
        questions: [
            '哪一個選擇最像平時的你？',
            '哪一個選擇，其實是你當下勉強自己做的？',
            '如果重新選一次，你最想改變哪一個決定？',
        ],
        takeaway: '選擇沒有標準答案，重要的是你看見了自己怎麼做決定。',
    };
}