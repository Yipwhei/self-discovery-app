// data/storyRules.ts
import type { BranchRule, StoryFlags } from '../types';

export function resolveBranch(rule: BranchRule, flags: StoryFlags): string {
    switch (rule) {
        // 2.2 結束後：同理 vs 分析
        case 'after_common':
            return flags.empathy > flags.analysisScore
                ? 'left_b1_3_1'
                : 'right_3f_3_1';

        // 左側 B1 3.2 後：分析 vs 行動
        case 'left_after_3_2':
            return flags.analysisScore > flags.actionScore
                ? 'left_left_4_1'
                : 'left_right_4_1';

        // 右側 3F 4.2 後：同理 vs 行動
        case 'right_after_4_2':
            return flags.empathy > flags.actionScore
                ? 'right_left_5_1'
                : 'right_right_5_1';

        // 左左：鍋爐房
        case 'ending_left_left':
            return flags.empathy + flags.trust + flags.strength >= flags.escape + 1
                ? 'ending_left_left_good'
                : 'ending_left_left_bad';

        // 左右：遭遇鬼魂
        case 'ending_left_right':
            return flags.empathy + flags.trust + flags.analysisScore >= flags.escape + 1
                ? 'ending_left_right_good'
                : 'ending_left_right_bad';

        // 右左：面對真相
        case 'ending_right_left':
            return flags.analysisScore + flags.empathy + flags.trust >= flags.escape + 1
                ? 'ending_right_left_good'
                : 'ending_right_left_bad';

        // 右右：強行突圍
        case 'ending_right_right':
            return flags.actionScore + flags.strength + flags.empathy >= flags.escape + 1
                ? 'ending_right_right_good'
                : 'ending_right_right_bad';

        default:
            return 'ending_left_left_bad';
    }
}