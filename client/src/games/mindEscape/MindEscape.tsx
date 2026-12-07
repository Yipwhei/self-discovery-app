// client/src/games/mindEscape/MindEscape.tsx
import { useReducer } from 'react';
import type { GameState, ChoiceRecord } from './types';
import { scenarios } from './data/scenarios';
import IntroStep from './steps/IntroStep';
import ScenarioStep from './steps/ScenarioStep';
import RecordCardStep from './steps/RecordCardStep';
import ReflectionStep from './steps/ReflectionStep';
// ✅ 引入剛剛寫的函式
import { getMindEscapeResult } from './data/feedback';

type Action =
    | { type: 'START' }
    | { type: 'CHOOSE'; record: ChoiceRecord }
    | { type: 'NEXT' }
    | { type: 'RESTART' };

const initialState: GameState = {
    phase: 'intro',
    currentIndex: 0,
    choices: [],
    pendingChoice: null,
};

function reducer(state: GameState, action: Action): GameState {
    switch (action.type) {
        case 'START':
            return { ...state, phase: 'scenario', currentIndex: 0, choices: [], pendingChoice: null };

        case 'CHOOSE': {
            const choices = [...state.choices, action.record];
            const isLast = choices.length >= scenarios.length;
            return {
                ...state,
                choices,
                pendingChoice: null,
                phase: isLast ? 'record' : 'scenario',
                currentIndex: isLast ? state.currentIndex : state.currentIndex + 1,
            };
        }

        case 'NEXT': {
            if (state.phase === 'record') {
                return { ...state, phase: 'reflection' };
            }
            return state;
        }

        case 'RESTART':
            return initialState;

        default:
            return state;
    }
}

// ✅ 接收 onComplete
export default function MindEscape({ onComplete }: { onComplete?: (data: any) => void }) {
    const [state, dispatch] = useReducer(reducer, initialState);

    switch (state.phase) {
        case 'intro':
            return <IntroStep onStart={() => dispatch({ type: 'START' })} />;

        case 'scenario': {
            const scenario = scenarios[state.currentIndex];
            return (
                <ScenarioStep
                    scenario={scenario}
                    index={state.currentIndex}
                    total={scenarios.length}
                    onChoose={(option) =>
                        dispatch({
                            type: 'CHOOSE',
                            record: {
                                scenarioId: scenario.id,
                                dimension: scenario.dimension,
                                optionId: option.id,
                                marker: option.marker,
                            },
                        })
                    }
                />
            );
        }

        case 'record':
            return (
                <RecordCardStep
                    choices={state.choices}
                    total={scenarios.length}
                    onNext={() => {
                        if (onComplete) {
                            const finalResult = getMindEscapeResult(state.choices);
                            console.log("🚀 準備傳給後端的資料：", finalResult); // 👈 加上這行
                            onComplete(finalResult);
                        } else {
                            dispatch({ type: 'NEXT' });
                        }
                    }}
                />
            );

        case 'reflection':
            return (
                <ReflectionStep
                    choices={state.choices}
                    onRestart={() => dispatch({ type: 'RESTART' })}
                />
            );

        default:
            return null;
    }
}