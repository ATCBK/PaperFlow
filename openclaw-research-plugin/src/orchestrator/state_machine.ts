export type ProjectState = 
  | 'INIT'
  | 'DATA_READY'
  | 'WAIT_USER_DATA_DECISION'
  | 'LITERATURE_READY'
  | 'WAIT_USER_LITERATURE_DECISION'
  | 'METHOD_POOL_READY'
  | 'WAIT_USER_METHOD_DECISION'
  | 'EXPERIMENT_PLAN_READY'
  | 'WAIT_USER_EXPERIMENT_DECISION'
  | 'RUNNING_EXPERIMENTS'
  | 'RESULTS_READY'
  | 'WAIT_USER_RESULT_DECISION'
  | 'PAPER_DRAFT_READY'
  | 'WAIT_USER_WRITING_DECISION'
  | 'REFERENCES_READY'
  | 'COMPILED'
  | 'EXPORTED';

export class StateMachine {
  private currentState: ProjectState;

  constructor(initialState: ProjectState = 'INIT') {
    this.currentState = initialState;
  }

  getCurrentState(): ProjectState {
    return this.currentState;
  }

  transition(nextState: ProjectState) {
    console.log(`[StateMachine] Transitioning from ${this.currentState} to ${nextState}`);
    // In a real implementation, we would validate valid transitions here
    this.currentState = nextState;
  }

  canProceedTo(targetState: ProjectState): boolean {
    // Implement transition validation rules based on the state machine diagram
    return true;
  }
}
