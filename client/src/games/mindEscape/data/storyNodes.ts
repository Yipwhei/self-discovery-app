// data/storyNodes.ts
import type { StoryNode } from '../types';

export const storyNodes: Record<string, StoryNode> = {
    // =====================
    // 開場：房間 / 門互動
    // =====================
    room_start: {
        id: 'room_start',
        type: 'interaction',
        title: '房間',
        narration: [
            '你睜開眼，房間沒有窗。門上有十道鎖。',
            '桌上有一杯水，杯壁還冒著水氣。',
        ],
        interactionType: 'door',
        options: [
            {
                id: 'open_door',
                text: '轉動門把走出去',
                marker: 'action',
                nextNodeId: 'common_1_1',
                score: { actionScore: 1 },
            },
        ],
    },

    // =====================
    // 共同主線 1.1 ~ 2.2
    // =====================
    common_1_1: {
        id: 'common_1_1',
        type: 'choice',
        title: '1.1 病房門外有白影',
        narration: ['走廊盡頭站著一個白影。它沒有動，像是在等你。'],
        options: [
            {
                id: 'direct_out',
                text: '直接走出去',
                marker: 'action',
                nextNodeId: 'common_1_2',
                score: { actionScore: 1 },
            },
            {
                id: 'retreat_observe',
                text: '退回房間觀察',
                marker: 'space',        // 原本是 'observe'
                nextNodeId: 'common_1_2',
                score: { analysisScore: 1 },
            },
            {
                id: 'shout_who',
                text: '大聲問「你是誰？」',
                marker: 'action',
                nextNodeId: 'common_1_2',
                effect: { ghostTrust: -1 },
                score: { actionScore: 1 },
            },
        ],
    },

    common_1_2: {
        id: 'common_1_2',
        type: 'choice',
        title: '1.2 白影沒有五官',
        narration: ['白影慢慢轉過來。它的臉上一片空白，沒有五官。'],
        options: [
            {
                id: 'stop_wait',
                text: '停下等它',
                marker: 'empathy',
                nextNodeId: 'common_2_1',
                score: { empathy: 1 },
            },
            {
                id: 'touch_it',
                text: '伸手碰它',
                marker: 'action',
                nextNodeId: 'common_2_1',
                score: { actionScore: 1 },
            },
            {
                id: 'run_away',
                text: '立即逃跑',
                marker: 'avoid',
                nextNodeId: 'common_2_1',
                effect: { ghostTrust: -1 },
                score: { analysisScore: 1, escape: 1 },
            },
        ],
    },

    common_2_1: {
        id: 'common_2_1',
        type: 'choice',
        title: '2.1 電梯按鈕',
        narration: ['電梯門開著，按鈕只有「上」與「下」。'],
        options: [
            {
                id: 'press_up',
                text: '按上',
                marker: 'action',
                nextNodeId: 'common_2_2',
                effect: { path: 'right' },
                score: { actionScore: 1 },
            },
            {
                id: 'press_down',
                text: '按下',
                marker: 'analyze',
                nextNodeId: 'common_2_2',
                effect: { path: 'left' },
                score: { analysisScore: 1 },
            },
            {
                id: 'take_stairs',
                text: '走樓梯',
                marker: 'adapt',        // 原本是 'avoid'
                nextNodeId: 'right_3f_3_1',
                effect: { path: 'right' },
                score: { escape: 1 },
            },
        ],
    },

    common_2_2: {
        id: 'common_2_2',
        type: 'choice',
        title: '2.2 門關上前，白影又出現',
        narration: ['電梯門準備關上。門縫外，白影又出現了。'],
        options: [
            {
                id: 'hold_door',
                text: '按住開門鍵等它',
                marker: 'empathy',
                nextNodeId: 'branch_after_common',
                effect: { ghostTrust: 1 },
                score: { empathy: 2 },
            },
            {
                id: 'pretend_ignore',
                text: '假裝沒看到',
                marker: 'avoid',
                nextNodeId: 'branch_after_common',
                score: { trust: -1, escape: 1 },
            },
            {
                id: 'wave_goodbye',
                text: '揮手再見',
                marker: 'empathy',
                nextNodeId: 'branch_after_common',
                score: { empathy: 1 },
            },
        ],
    },

    // =====================
    // 共同主線後分流
    // =====================
    branch_after_common: {
        id: 'branch_after_common',
        type: 'branch',
        narration: [],
        branchRule: 'after_common',
    },

    // =====================
    // 左側路線：B1 地下室
    // =====================
    left_b1_3_1: {
        id: 'left_b1_3_1',
        type: 'choice',
        title: '左線 3.1 B1 病歷牆',
        narration: ['電梯停在地下室。走廊牆上貼滿病歷，紙張微微晃動。'],
        options: [
            {
                id: 'read_records',
                text: '仔細閱讀病歷',
                marker: 'analyze',
                nextNodeId: 'left_b1_3_2',
                score: { analysisScore: 1 },
            },
            {
                id: 'walk_forward',
                text: '直接往前走',
                marker: 'action',
                nextNodeId: 'left_b1_3_2',
                score: { actionScore: 1 },
            },
            {
                id: 'call_friend_name',
                text: '呼喊朋友的名字',
                marker: 'empathy',
                nextNodeId: 'left_b1_3_2',
                score: { empathy: 1 },
            },
        ],
    },

    left_b1_3_2: {
        id: 'left_b1_3_2',
        type: 'choice',
        title: '左線 3.2 鏡子',
        narration: ['走廊盡頭有一面鏡子。鏡子裡的你，對你笑了。'],
        options: [
            {
                id: 'touch_mirror',
                text: '觸碰鏡子',
                marker: 'action',
                nextNodeId: 'branch_left_after_3_2',
                score: { actionScore: 1 },
            },
            {
                id: 'ignore_mirror',
                text: '無視它繼續走',
                marker: 'analyze',
                nextNodeId: 'branch_left_after_3_2',
                score: { analysisScore: 1 },
            },
            {
                id: 'talk_to_mirror',
                text: '對鏡子說話',
                marker: 'empathy',
                nextNodeId: 'branch_left_after_3_2',
                score: { empathy: 1 },
            },
        ],
    },

    branch_left_after_3_2: {
        id: 'branch_left_after_3_2',
        type: 'branch',
        narration: [],
        branchRule: 'left_after_3_2',
    },

    // =====================
    // 左左線：探索鍋爐房
    // =====================
    left_left_4_1: {
        id: 'left_left_4_1',
        type: 'choice',
        title: '左左線 4.1 鍋爐房門鎖住了',
        narration: ['鍋爐房的門鎖住了，門後傳來低沉的機械聲。'],
        options: [
            {
                id: 'ram_door',
                text: '奮力撞開',
                marker: 'strength',
                nextNodeId: 'left_left_4_2',
                score: { strength: 1, actionScore: 1 },
            },
            {
                id: 'find_key',
                text: '找鑰匙',
                marker: 'analyze',
                nextNodeId: 'left_left_4_2',
                score: { analysisScore: 1 },
            },
            {
                id: 'give_up_door',
                text: '放棄',
                marker: 'avoid',
                nextNodeId: 'left_left_4_2',
                score: { escape: 1 },
            },
        ],
    },

    left_left_4_2: {
        id: 'left_left_4_2',
        type: 'choice',
        title: '左左線 4.2 朋友突然出現',
        narration: ['門開後，朋友突然出現說：「快走！」'],
        options: [
            {
                id: 'believe_friend',
                text: '相信他',
                marker: 'trust',
                nextNodeId: 'left_left_5_1',
                score: { trust: 1 },
            },
            {
                id: 'doubt_friend',
                text: '懷疑他',
                marker: 'analyze',
                nextNodeId: 'left_left_5_1',
                score: { analysisScore: 1 },
            },
            {
                id: 'ask_how_came',
                text: '問他怎麼來的',
                marker: 'introspect',
                nextNodeId: 'left_left_5_1',
                score: { analysisScore: 1 },
            },
        ],
    },

    left_left_5_1: {
        id: 'left_left_5_1',
        type: 'choice',
        title: '左左線 5.1 朋友遞給你地圖',
        narration: ['朋友遞給你一張地圖，上面寫著：「不要相信鏡子」。'],
        options: [
            {
                id: 'tear_map',
                text: '撕掉地圖',
                marker: 'suppress',
                nextNodeId: 'left_left_5_2',
                score: { trust: -1 },
            },
            {
                id: 'take_map',
                text: '收下地圖',
                marker: 'trust',
                nextNodeId: 'left_left_5_2',
                effect: { hasMap: true },
                score: { trust: 1 },
            },
            {
                id: 'question_friend_map',
                text: '質問朋友',
                marker: 'confront',
                nextNodeId: 'left_left_5_2',
                score: { analysisScore: 1 },
            },
        ],
    },

    left_left_5_2: {
        id: 'left_left_5_2',
        type: 'choice',
        title: '左左線 5.2 出口與鐵門',
        narration: ['出口就在前方，但身後的厚重鐵門卻突然落下，但朋友被鐵門困住了。'],
        options: [
            {
                id: 'save_friend',
                text: '回頭救他',
                marker: 'empathy',
                nextNodeId: 'branch_ending_left_left',
                score: { empathy: 2, trust: 1 },
            },
            {
                id: 'flee_alone',
                text: '獨自逃跑',
                marker: 'avoid',
                nextNodeId: 'ending_left_left_bad',   // ← 原本是 'branch_ending_left_left'
                score: { escape: 2 },
            },
            {
                id: 'stay_together',
                text: '一起留下',
                marker: 'bear',
                nextNodeId: 'branch_ending_left_left',
                score: { empathy: 1 },
            },
        ],
    },

    branch_ending_left_left: {
        id: 'branch_ending_left_left',
        type: 'branch',
        narration: [],
        branchRule: 'ending_left_left',
    },

    // =====================
    // 左右線：遭遇鬼魂
    // =====================
    left_right_4_1: {
        id: 'left_right_4_1',
        type: 'choice',
        title: '左右線 4.1 黑暗中的鬼魂',
        narration: ['黑暗中出現鬼魂，它擋住去路。'],
        options: [
            {
                id: 'rush_ghost',
                text: '衝過去',
                marker: 'action',
                nextNodeId: 'left_right_4_2',
                score: { actionScore: 1 },
            },
            {
                id: 'soothe_ghost',
                text: '安撫它',
                marker: 'empathy',
                nextNodeId: 'left_right_4_2',
                score: { empathy: 1 },
            },
            {
                id: 'flee_ghost',
                text: '逃跑',
                marker: 'avoid',
                nextNodeId: 'left_right_4_2',
                score: { escape: 1 },
            },
        ],
    },

    left_right_4_2: {
        id: 'left_right_4_2',
        type: 'choice',
        title: '左右線 4.2 手環上的名字',
        narration: ['鬼魂指著你的手環說：「這是你的名字。」'],
        options: [
            {
                id: 'admit_name',
                text: '承認',
                marker: 'accept',
                nextNodeId: 'left_right_5_1',
                score: { trust: 1, empathy: 1 },
            },
            {
                id: 'deny_name',
                text: '否認',
                marker: 'suppress',
                nextNodeId: 'left_right_5_1',
                score: { escape: 1 },
            },
            {
                id: 'ask_ghost_who',
                text: '反問它是誰',
                marker: 'analyze',
                nextNodeId: 'left_right_5_1',
                score: { analysisScore: 1 },
            },
        ],
    },

    left_right_5_1: {
        id: 'left_right_5_1',
        type: 'choice',
        title: '左右線 5.1 朋友拿刀指著鬼魂',
        narration: ['朋友趕到，拿刀指著鬼魂。'],
        options: [
            {
                id: 'stop_friend',
                text: '阻止朋友',
                marker: 'empathy',
                nextNodeId: 'left_right_5_2',
                score: { empathy: 1, trust: 1 },
            },
            {
                id: 'help_friend',
                text: '幫朋友',
                marker: 'confront',
                nextNodeId: 'left_right_5_2',
                score: { actionScore: 1 },
            },
            {
                id: 'flee_chance',
                text: '趁機逃跑',
                marker: 'avoid',
                nextNodeId: 'left_right_5_2',
                score: { escape: 2 },
            },
        ],
    },

    left_right_5_2: {
        id: 'left_right_5_2',
        type: 'choice',
        title: '左右線 5.2 朋友受重傷',
        narration: ['鬼魂消失了，朋友受了重傷。'],
        options: [
            {
                id: 'carry_friend',
                text: '揹他走',
                marker: 'bear',
                nextNodeId: 'branch_ending_left_right',
                score: { empathy: 1, strength: 1 },
            },
            {
                id: 'stay_care',
                text: '留下照顧他',
                marker: 'empathy',
                nextNodeId: 'branch_ending_left_right',
                score: { empathy: 1 },
            },
            {
                id: 'seek_help_out',
                text: '出去求救',
                marker: 'seekHelp',
                nextNodeId: 'branch_ending_left_right',
                score: { actionScore: 1, trust: 1 },
            },
        ],
    },

    branch_ending_left_right: {
        id: 'branch_ending_left_right',
        type: 'branch',
        narration: [],
        branchRule: 'ending_left_right',
    },

    // =====================
    // 右側路線：3F 病房線
    // =====================
    right_3f_3_1: {
        id: 'right_3f_3_1',
        type: 'choice',
        title: '右線 3.1 持刀男人',
        narration: ['你到達了 3F，走廊燈光閃爍。你發現你的朋友，持刀的男人朝你走來'],
        options: [
            {
                id: 'resist_man',
                text: '奮力抵抗',
                marker: 'confront',
                nextNodeId: 'right_3f_3_2',
                score: { actionScore: 2 },
            },
            {
                id: 'flee_3f',
                text: '轉身逃跑',
                marker: 'avoid',
                nextNodeId: 'right_3f_3_2',
                score: { analysisScore: 1, escape: 1 },
            },
            {
                id: 'hands_up',
                text: '舉手說「我沒有惡意」',
                marker: 'empathy',
                nextNodeId: 'right_3f_3_2',
                score: { empathy: 2 },
            },
        ],
    },

    right_3f_3_2: {
        id: 'right_3f_3_2',
        type: 'choice',
        title: '右線 3.2 男人抓住你的手',
        narration: ['男人放下刀，但突然抓住你的手。'],
        options: [
            {
                id: 'shake_off',
                text: '甩開他',
                marker: 'action',
                nextNodeId: 'right_3f_4_1',
                score: { actionScore: 1 },
            },
            {
                id: 'look_eyes',
                text: '看著他的眼睛',
                marker: 'empathy',
                nextNodeId: 'right_3f_4_1',
                score: { empathy: 1 },
            },
            {
                id: 'shout_help',
                text: '大聲呼救',
                marker: 'action',
                nextNodeId: 'right_3f_4_1',
                score: { actionScore: 1 },
            },
        ],
    },

    right_3f_4_1: {
        id: 'right_3f_4_1',
        type: 'choice',
        title: '右線 4.1 朋友衝出來',
        narration: ['朋友站出來推開男人，拉著你跑。'],
        options: [
            {
                id: 'follow_friend',
                text: '跟著朋友跑',
                marker: 'trust',
                nextNodeId: 'right_3f_4_2',
                score: { trust: 1 },
            },
            {
                id: 'look_back',
                text: '回頭看那個男人',
                marker: 'empathy',
                nextNodeId: 'right_3f_4_2',
                score: { empathy: 1 },
            },
            {
                id: 'ask_how_here',
                text: '問朋友「你怎麼在這裡？」',
                marker: 'analyze',
                nextNodeId: 'right_3f_4_2',
                score: { analysisScore: 1 },
            },
        ],
    },

    right_3f_4_2: {
        id: 'right_3f_4_2',
        type: 'choice',
        title: '右線 4.2 院長室的地圖',
        narration: ['逃進院長室，門被反鎖。朋友說：「地圖在這裡。」'],
        options: [
            {
                id: 'let_friend_map',
                text: '讓朋友拿地圖',
                marker: 'trust',
                nextNodeId: 'branch_right_after_4_2',
                score: { trust: 1 },
            },
            {
                id: 'grab_map',
                text: '自己搶過來看',
                marker: 'action',
                nextNodeId: 'branch_right_after_4_2',
                score: { actionScore: 1 },
            },
            {
                id: 'ask_safe',
                text: '問朋友「你確定這裡安全嗎？」',
                marker: 'analyze',
                nextNodeId: 'branch_right_after_4_2',
                score: { analysisScore: 1 },
            },
        ],
    },

    branch_right_after_4_2: {
        id: 'branch_right_after_4_2',
        type: 'branch',
        narration: [],
        branchRule: 'right_after_4_2',
    },

    // =====================
    // 右左線：面對真相
    // =====================
    right_left_5_1: {
        id: 'right_left_5_1',
        type: 'choice',
        title: '右左線 5.1 你才是病人',
        narration: ['朋友說：「其實你才是這裡的病人。」'],
        options: [
            {
                id: 'deny_patient',
                text: '否認，這不可能',
                marker: 'action',
                nextNodeId: 'right_left_5_2',
                score: { actionScore: 1 },
            },
            {
                id: 'believe_collapse',
                text: '相信他，感到崩潰',
                marker: 'empathy',
                nextNodeId: 'right_left_5_2',
                score: { empathy: 1 },
            },
            {
                id: 'ask_who_are_you',
                text: '問他「那你又是誰？」',
                marker: 'analyze',
                nextNodeId: 'right_left_5_2',
                score: { analysisScore: 1 },
            },
        ],
    },

    right_left_5_2: {
        id: 'right_left_5_2',
        type: 'choice',
        title: '右左線 5.2 醫生要打針',
        narration: ['精神科醫生走進來，要給你打針。'],
        options: [
            {
                id: 'run_injection',
                text: '奪門而出',
                marker: 'action',
                nextNodeId: 'branch_ending_right_left',
                score: { actionScore: 1 },
            },
            {
                id: 'accept_injection',
                text: '接受注射',
                marker: 'accept',
                nextNodeId: 'ending_right_left_bad',  // ← 原本是 'branch_ending_right_left'
                score: { empathy: 1 },
            },
            {
                id: 'question_doctor',
                text: '質問醫生真相',
                marker: 'analyze',
                nextNodeId: 'branch_ending_right_left',
                score: { analysisScore: 1 },
            },
        ],
    },

    branch_ending_right_left: {
        id: 'branch_ending_right_left',
        type: 'branch',
        narration: [],
        branchRule: 'ending_right_left',
    },

    // =====================
    // 右右線：強行突圍
    // =====================
    right_right_5_1: {
        id: 'right_right_5_1',
        type: 'choice',
        title: '右右線 5.1 只能容納一人的通道',
        narration: ['朋友發現逃生通道，但只能容納一人。'],
        options: [
            {
                id: 'let_friend_first',
                text: '讓朋友先走',
                marker: 'empathy',
                nextNodeId: 'right_right_5_2',
                score: { empathy: 1 },
            },
            {
                id: 'self_first',
                text: '自己先擠進去',
                marker: 'action',
                nextNodeId: 'right_right_5_2',
                score: { actionScore: 1 },
            },
            {
                id: 'smash_together',
                text: '一起用力把通道砸開',
                marker: 'strength',
                nextNodeId: 'right_right_5_2',
                score: { strength: 1, actionScore: 1 },
            },
        ],
    },

    right_right_5_2: {
        id: 'right_right_5_2',
        type: 'choice',
        title: '右右線 5.2 懸崖邊',
        narration: ['通道外是懸崖，朋友不慎滑落。'],
        options: [
            {
                id: 'hold_friend',
                text: '死命拉住他',
                marker: 'action',
                nextNodeId: 'branch_ending_right_right',
                score: { actionScore: 1, strength: 1 },
            },
            {
                id: 'find_rope',
                text: '尋找繩索',
                marker: 'analyze',
                nextNodeId: 'branch_ending_right_right',
                score: { analysisScore: 1 },
            },
            {
                id: 'let_go',
                text: '鬆手，自己逃跑',
                marker: 'avoid',
                nextNodeId: 'ending_right_right_bad', // ← 原本是 'branch_ending_right_right'
                score: { escape: 2 },
            },
            {
                id: 'call_for_help',
                text: '大聲呼救，尋找附近的救援',
                marker: 'seekHelp',
                nextNodeId: 'branch_ending_right_right',
                score: { actionScore: 1, trust: 1 },
            },
        ],
    },

    branch_ending_right_right: {
        id: 'branch_ending_right_right',
        type: 'branch',
        narration: [],
        branchRule: 'ending_right_right',
    },

    // =====================
    // 八個結局節點
    // =====================
    ending_left_left_good: {
        id: 'ending_left_left_good',
        type: 'ending',
        endingId: 'good',
        narration: ['你回頭救出朋友，兩人一起逃出鍋爐房。外頭是凌晨的天空。'],
    },
    ending_left_left_bad: {
        id: 'ending_left_left_bad',
        type: 'ending',
        endingId: 'bad',
        narration: ['你獨自跑向出口，身後的鐵門再也沒有打開。'],
    },

    ending_left_right_good: {
        id: 'ending_left_right_good',
        type: 'ending',
        endingId: 'good',
        narration: ['你解開了鬼魂與名字的真相，帶著朋友離開地下室。'],
    },
    ending_left_right_bad: {
        id: 'ending_left_right_bad',
        type: 'ending',
        endingId: 'bad',
        narration: ['你沒能面對真相，鬼魂的低語留在腦中，久久不散。'],
    },

    ending_right_left_good: {
        id: 'ending_right_left_good',
        type: 'ending',
        endingId: 'good',
        narration: ['你清醒過來，拒絕被注射，找到真正的出口。'],
    },
    ending_right_left_bad: {
        id: 'ending_right_left_bad',
        type: 'ending',
        endingId: 'bad',
        narration: ['針頭落下，你留在醫院裡，慢慢忘記自己為何而來。'],
    },

    ending_right_right_good: {
        id: 'ending_right_right_good',
        type: 'ending',
        endingId: 'good',
        narration: ['你死命拉住朋友，兩人一起從懸崖邊獲救。'],
    },
    ending_right_right_bad: {
        id: 'ending_right_right_bad',
        type: 'ending',
        endingId: 'bad',
        narration: ['你鬆開手，獨自逃出。回頭時，懸崖邊已經沒有人。'],
    },
};