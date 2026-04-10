export declare class ExperimentRunner {
    runBatch(plan: any): Promise<{
        total: number;
        successes: number;
        failures: number;
        results: ({
            id: any;
            status: string;
            metrics: {
                accuracy: number;
                f1: number;
            };
            artifacts: {
                log: string;
                eval: string;
                checkpoint: string;
            };
            error?: undefined;
        } | {
            id: any;
            status: string;
            error: string;
            metrics: null;
            artifacts?: undefined;
        })[];
    }>;
}
