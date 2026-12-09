// types.ts
export type MarkerCode =
    | 'action' | 'observe' | 'analyze'
    | 'direct' | 'space' | 'introspect'
    | 'confront' | 'bear' | 'seekHelp'
    | 'adapt' | 'accept' | 'suppress'
    | 'persist' | 'regulate' | 'avoid'
    | 'empathy' | 'trust' | 'strength';

// 白紙分支判定用的數值
export type ScoreKey =
    | 'empathy'
    | 'actionScore'
    | 'analysisScore'
    | 'trust'
    | 'escape'
    | 'strength';

export interface ChoiceRecord {
    nodeId: string;
    marker: MarkerCode;
    optionId: string;
    storyEvent?: string;
}

export interface StoryFlags {
    ghostTrust: number;
    friendTrust: number;
    hasMap: boolean;
    path: 'left' | 'right' | null;

    // 白紙分流分數
    empathy: number;
    actionScore: number;
    analysisScore: number;
    trust: number;
    escape: number;
    strength: number;
}

export type NodeType = 'narrative' | 'interaction' | 'choice' | 'ending' | 'branch';

export type BranchRule =
    | 'after_common'
    | 'left_after_3_2'
    | 'right_after_4_2'
    | 'ending_left_left'
    | 'ending_left_right'
    | 'ending_right_left'
    | 'ending_right_right';

export interface StoryOption {
    id: string;
    text: string;
    marker: MarkerCode;
    nextNodeId: string;
    effect?: Partial<StoryFlags>;
    score?: Partial<Record<ScoreKey, number>>;
}

export interface StoryNode {
    id: string;
    type: NodeType;
    title?: string;
    narration: string[];
    interactionType?: 'door' | 'elevator' | 'button';
    options?: StoryOption[];
    endingId?: 'good' | 'bad';
    branchRule?: BranchRule;
}

export interface GameState {
    phase: 'intro' | 'story' | 'ending' | 'record';
    currentNodeId: string;
    choices: ChoiceRecord[];
    flags: StoryFlags;
    endingId: string | null;
}

// 給 markers.ts 用
export interface MarkerMeta {
    code: MarkerCode;
    label: string;
    dimension: 'pressure' | 'interpersonal' | 'conflict' | 'loss' | 'selfCare' | 'story';
    icon: string;
    color: string;
}

// 舊十題流程保留相容用
export interface Option {
    id: string;
    text: string;
    marker: MarkerCode;
}

export interface Scenario {
    id: string;
    dimension: string;
    title: string;
    prompt: string;
    options: Option[];
}

export interface FeedbackLayer {
    pattern: string;
    reminder: string;
    questions: string[];
    takeaway: string;
}