import type { Scenario } from '../types';

export const scenarios: Scenario[] = [
    {
        id: 'elevator',
        dimension: 'pressure',
        title: '關卡一：電梯故障',
        prompt: '你走進電梯，門關上後突然停電，一片漆黑，手機沒訊號。你會：',
        options: [
            { id: 'elevator-a', text: '立刻按警鈴、大聲呼救', marker: 'action' },
            { id: 'elevator-b', text: '靠牆坐下，深呼吸，等救援', marker: 'observe' },
            { id: 'elevator-c', text: '拿手機手電筒檢查按鈕、找逃生說明', marker: 'analyze' },
        ],
    },
    {
        id: 'readNoReply',
        dimension: 'interpersonal',
        title: '關卡二：朋友已讀不回',
        prompt: '你傳了一段很長的話給好朋友，對方已讀但三天沒回。你會：',
        options: [
            { id: 'read-a', text: '直接再傳「你還好嗎？怎麼沒回？」', marker: 'direct' },
            { id: 'read-b', text: '先放著，想說對方可能在忙', marker: 'space' },
            { id: 'read-c', text: '反覆看對話，想自己是不是說錯話', marker: 'introspect' },
        ],
    },
    {
        id: 'groupProject',
        dimension: 'conflict',
        title: '關卡三：分組報告有人擺爛',
        prompt: '小組報告剩兩天，有組員完全沒交東西。你會：',
        options: [
            { id: 'group-a', text: '當面跟他說清楚，要求他補上', marker: 'confront' },
            { id: 'group-b', text: '自己熬夜補完，不想撕破臉', marker: 'bear' },
            { id: 'group-c', text: '跟老師或組長反映，讓制度處理', marker: 'seekHelp' },
        ],
    },
    {
        id: 'badPrize',
        dimension: 'loss',
        title: '關卡四：抽到不想要的獎品',
        prompt: '你參加活動抽獎，抽到一個你完全用不到的獎品。你會：',
        options: [
            { id: 'prize-a', text: '立刻問旁邊的人要不要交換', marker: 'adapt' },
            { id: 'prize-b', text: '收下，想說也許以後用得到', marker: 'accept' },
            { id: 'prize-c', text: '覺得有點悶，但算了', marker: 'suppress' },
        ],
    },
    {
        id: 'lateNight',
        dimension: 'selfCare',
        title: '關卡五：深夜突然很累',
        prompt: '晚上十一點，你明明很累，但還有一件事沒做完。你會：',
        options: [
            { id: 'night-a', text: '撐完再睡', marker: 'persist' },
            { id: 'night-b', text: '設鬧鐘明早再做，先睡', marker: 'regulate' },
            { id: 'night-c', text: '滑手機放空半小時再說', marker: 'avoid' },
        ],
    },
    {
        id: 'presentationBlank',
        dimension: 'pressure',
        title: '關卡六：上台報告突然腦袋空白',
        prompt: '你上台報告，講到一半突然腦袋一片空白，台下幾十雙眼睛看著你。你會：',
        options: [
            { id: 'blank-a', text: '直接說「抱歉我卡住了」，停下來深呼吸再繼續', marker: 'observe' },
            { id: 'blank-b', text: '跳過這段，先講後面記得的內容', marker: 'action' },
            { id: 'blank-c', text: '快速回想簡報架構，從下一張投影片接回來', marker: 'analyze' },
        ],
    },
    {
        id: 'groupChatIgnored',
        dimension: 'interpersonal',
        title: '關卡七：群組裡你的發言被忽略',
        prompt: '你在群組提出一個想法，大家卻接著聊別的話題，完全沒人回應你。你會：',
        options: [
            { id: 'chat-a', text: '直接再 tag 一次，問大家覺得怎樣', marker: 'direct' },
            { id: 'chat-b', text: '算了，等有機會再私下跟比較熟的人說', marker: 'space' },
            { id: 'chat-c', text: '回頭想是不是自己表達得不清楚、時機不對', marker: 'introspect' },
        ],
    },
    {
        id: 'friendBorrows',
        dimension: 'conflict',
        title: '關卡八：朋友借東西一直沒還',
        prompt: '朋友借了你一個東西，說好一週還，過了快一個月都沒提。你會：',
        options: [
            { id: 'borrow-a', text: '直接開口提醒他「那個東西還在嗎？」', marker: 'confront' },
            { id: 'borrow-b', text: '想說他可能忘了，再等等看，真的需要才問', marker: 'bear' },
            { id: 'borrow-c', text: '請共同朋友幫忙側面提醒一下', marker: 'seekHelp' },
        ],
    },
    {
        id: 'planCancelled',
        dimension: 'loss',
        title: '關卡九：期待很久的計畫被取消',
        prompt: '你期待很久的旅行，出發前一天因為突發狀況被迫取消。你會：',
        options: [
            { id: 'cancel-a', text: '馬上查還有沒有其他替代方案，重新安排', marker: 'adapt' },
            { id: 'cancel-b', text: '告訴自己「也沒辦法」，把假留下來以後再用', marker: 'accept' },
            { id: 'cancel-c', text: '嘴上說沒事，心裡悶了好幾天', marker: 'suppress' },
        ],
    },
    {
        id: 'burnoutSignal',
        dimension: 'selfCare',
        title: '關卡十：連續忙碌後的身體警訊',
        prompt: '連續忙了好幾週，你開始頭痛、睡不好，但事情還沒告一段落。你會：',
        options: [
            { id: 'burnout-a', text: '再撐一下，等這段忙完再好好休息', marker: 'persist' },
            { id: 'burnout-b', text: '先砍掉一些不必要的事，讓自己喘口氣', marker: 'regulate' },
            { id: 'burnout-c', text: '滑短影音、打遊戲轉移注意力，假裝沒事', marker: 'avoid' },
        ],
    },
];