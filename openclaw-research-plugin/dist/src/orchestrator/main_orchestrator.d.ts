export declare class MainOrchestrator {
    private stateMachine;
    private initializer;
    private datasetManager;
    private literatureScout;
    private experimentPlanner;
    private experimentRunner;
    private experimentTroubleshooter;
    private writer;
    private analyst;
    private citation;
    private compiler;
    private installer;
    private composer;
    private appendix;
    private bundler;
    private gate;
    private arxivRetriever;
    private selfCritic;
    private memoryManager;
    private visualAnalysisAgent;
    private dashboardServer;
    constructor();
    /**
     * Main dispatch method mapping tool calls to stage executors
     */
    dispatch(stage: string, args: any): Promise<any>;
    stopDashboard(): void;
    private executeSetup;
    private executeInit;
    private executeIngestData;
    private executeLiterature;
    private executeCompose;
    private executePlanning;
    private executeRuns;
    private executeWriting;
    private executeAnalyze;
    private executeCompile;
    private executeAppendix;
    private executeBundle;
    private executeArxivSearch;
    private executeArxivDownload;
    private executeArxivExportCitations;
    private executeArxivExportEvidence;
}
