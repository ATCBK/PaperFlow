export declare class ExperimentRunner {
    private config;
    /**
     * Executes experiments by calling a real Python training script in a child process
     */
    runBatch(plan: any): Promise<{
        total: number;
        successes: number;
        failures: number;
        results: ({
            id: any;
            run_id: string;
            baseline: any;
            modules: any;
            hyperparameters: any;
            seed: any;
            status: string;
            error: any;
            details: string;
            timing: {
                start: string;
                end: string;
                duration_seconds: number;
            };
        } | {
            id: any;
            run_id: string;
            baseline: any;
            modules: any;
            hyperparameters: any;
            seed: any;
            status: string;
            metrics: any;
            artifacts: {
                log: string;
                eval: string;
            };
            timing: {
                start: string;
                end: string;
                duration_seconds: number;
            };
        })[];
    }>;
}
