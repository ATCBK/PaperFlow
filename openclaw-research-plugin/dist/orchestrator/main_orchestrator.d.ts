export declare class MainOrchestrator {
    private stateMachine;
    private initializer;
    private datasetManager;
    private literatureScout;
    private experimentPlanner;
    private experimentRunner;
    private writer;
    constructor();
    /**
     * Main dispatch method mapping tool calls to stage executors
     */
    dispatch(stage: string, args: any): Promise<any>;
    private executeInit;
    private executeIngestData;
    private executeLiterature;
    private executePlanning;
    private executeRuns;
    private executeWriting;
}
