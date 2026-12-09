// MindEscape.tsx
import { useReducer, useRef, useState } from 'react';
import type { GameState, ChoiceRecord, StoryOption, ScoreKey } from './types';
import { storyNodes } from './data/storyNodes';
import { resolveBranch } from './data/storyRules';
import { getMindEscapeResult } from './data/feedback';
import IntroStep from './steps/IntroStep';
import StoryStep from './steps/StoryStep';
import EndingStep from './steps/EndingStep';
import RecordCardStep from './steps/RecordCardStep';

type Action =
    | { type: 'START' }
    | { type: 'CHOOSE'; option: StoryOption }
    | { type: 'GO_TO_RECORD' }
    | { type: 'RESTART' };

const initialState: GameState = {
    phase: 'intro',
    currentNodeId: 'room_start',
    choices: [],
    flags: {
        ghostTrust: 0,
        friendTrust: 0,
        hasMap: false,
        path: null,
        empathy: 0,
        actionScore: 0,
        analysisScore: 0,
        trust: 0,
        escape: 0,
        strength: 0,
    },
    endingId: null,
};

function applyOptionFlags(flags: GameState['flags'], option: StoryOption) {
    const next = { ...flags, ...(option.effect ?? {}) };

    if (option.score) {
        (Object.keys(option.score) as ScoreKey[]).forEach((key) => {
            next[key] += option.score?.[key] ?? 0;
        });
    }

    return next;
}

function reducer(state: GameState, action: Action): GameState {
    switch (action.type) {
        case 'START':
            return { ...initialState, phase: 'story' };

        case 'CHOOSE': {
            const { option } = action;

            const newChoice: ChoiceRecord = {
                nodeId: state.currentNodeId,
                marker: option.marker,
                optionId: option.id,
            };

            const choices = [...state.choices, newChoice];
            const flags = applyOptionFlags(state.flags, option);

            let nextNodeId = option.nextNodeId;
            let guard = 0;

            // 自動處理 branch 節點，例如 2.2 後的分流
            while (storyNodes[nextNodeId]?.type === 'branch' && guard < 10) {
                const branchNode = storyNodes[nextNodeId];
                if (!branchNode.branchRule) break;
                nextNodeId = resolveBranch(branchNode.branchRule, flags);
                guard += 1;
            }

            const nextNode = storyNodes[nextNodeId];
            if (!nextNode) return state;

            const isEnding = nextNode.type === 'ending';

            return {
                ...state,
                choices,
                flags,
                currentNodeId: nextNodeId,
                phase: isEnding ? 'ending' : 'story',
                endingId: isEnding ? nextNode.endingId ?? null : null,
            };
        }

        case 'GO_TO_RECORD':
            return { ...state, phase: 'record' };

        case 'RESTART':
            return initialState;

        default:
            return state;
    }
}

/**
 * onComplete 契約：
 *   - 回傳 void / true          → 視為成功，鎖定不再觸發
 *   - 回傳 false                → 視為失敗，允許重試
 *   - 回傳 Promise              → 依 resolve 值判斷；若 reject 視為失敗，允許重試
 *
 * ⚠️ 若要完整支援「失敗後重試」，請確認 JourneyPage 的 handleGameComplete
 *    在 catch 中 `throw err`（或回傳 false），這樣才會重新開放按鈕。
 */
type MindEscapeProps = {
    onComplete?: (data: any) => void | boolean | Promise<void | boolean>;
};

export default function MindEscape({ onComplete }: MindEscapeProps) {
    const [state, dispatch] = useReducer(reducer, initialState);

    // 提交中狀態（給按鈕顯示 loading / 禁用）
    const [saving, setSaving] = useState(false);
    // 同步鎖：擋掉 React state 尚未更新時的連點
    const submittingRef = useRef(false);
    // 已成功提交後鎖定，避免成功後再被觸發第二次
    const submittedRef = useRef(false);

    const currentNode = storyNodes[state.currentNodeId];

    const handleSave = async () => {
        if (submittingRef.current || submittedRef.current) return;

        submittingRef.current = true;
        setSaving(true);

        const finalResult = {
            ...getMindEscapeResult(state.choices),
            ending: state.endingId,
        };

        try {
            let success = true;
            if (onComplete) {
                const ret = onComplete(finalResult);
                const resolved = ret instanceof Promise ? await ret : ret;
                if (resolved === false) success = false;
            }

            if (success) {
                submittedRef.current = true; // 成功後永久鎖定，避免二次提交
            } else {
                // 失敗：重新開放，讓使用者能按鈕重試
                submittingRef.current = false;
                setSaving(false);
            }
        } catch (err) {
            console.error('[MindEscape] onComplete failed:', err);
            // 失敗：重新開放重試
            submittingRef.current = false;
            setSaving(false);
        }
    };

    switch (state.phase) {
        case 'intro':
            return <IntroStep onStart={() => dispatch({ type: 'START' })} />;

        case 'story':
            return (
                <StoryStep
                    node={currentNode}
                    onChoose={(option) => dispatch({ type: 'CHOOSE', option })}
                />
            );

        case 'ending':
            return (
                <EndingStep
                    node={currentNode}
                    flags={state.flags}
                    onNext={() => dispatch({ type: 'GO_TO_RECORD' })}
                />
            );

        case 'record':
            return (
                <RecordCardStep
                    choices={state.choices}
                    endingId={state.endingId}
                    saving={saving}
                    onNext={handleSave}
                />
            );

        default:
            return null;
    }
}