export type MarkerCode =
    | 'action' | 'observe' | 'analyze'
    | 'direct' | 'space' | 'introspect'
    | 'confront' | 'bear' | 'seekHelp'
    | 'adapt' | 'accept' | 'suppress'
    | 'persist' | 'regulate' | 'avoid';

export type Dimension =
    | 'pressure' | 'interpersonal' | 'conflict' | 'loss' | 'selfCare';

export interface Option {
    id: string;
    text: string;
    marker: MarkerCode;
}

export interface Scenario {
    id: string;
    dimension: Dimension;
    title: string;
    prompt: string;
    options: Option[];
}

export interface ChoiceRecord {
    scenarioId: string;
    dimension: Dimension;
    optionId: string;
    marker: MarkerCode;
    reason?: string;
}

export interface MarkerMeta {
    code: MarkerCode;
    label: string;
    dimension: Dimension;
    icon: string;
    color: string;
}

export interface FeedbackLayer {
    pattern: string;
    reminder: string;
    questions: string[];
    takeaway: string;
}

export type Phase =
    | 'intro' | 'scenario' | 'reason' | 'record' | 'feedback' | 'reflection';

export interface GameState {
    phase: Phase;
    currentIndex: number;
    choices: ChoiceRecord[];
    pendingChoice: ChoiceRecord | null;
}