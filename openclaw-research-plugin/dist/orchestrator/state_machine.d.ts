export type ProjectState = 'INIT' | 'DATA_READY' | 'WAIT_USER_DATA_DECISION' | 'LITERATURE_READY' | 'WAIT_USER_LITERATURE_DECISION' | 'METHOD_POOL_READY' | 'WAIT_USER_METHOD_DECISION' | 'EXPERIMENT_PLAN_READY' | 'WAIT_USER_EXPERIMENT_DECISION' | 'RUNNING_EXPERIMENTS' | 'RESULTS_READY' | 'WAIT_USER_RESULT_DECISION' | 'PAPER_DRAFT_READY' | 'WAIT_USER_WRITING_DECISION' | 'REFERENCES_READY' | 'COMPILED' | 'EXPORTED';
export declare class StateMachine {
    private currentState;
    constructor(initialState?: ProjectState);
    getCurrentState(): ProjectState;
    transition(nextState: ProjectState): void;
    canProceedTo(targetState: ProjectState): boolean;
}
