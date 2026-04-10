export declare class ExperimentTroubleshooter {
    private config;
    private static readonly SAFE_FALLBACK_TRAIN;
    /**
     * Reads failed runs or low performance runs, asks the LLM to troubleshoot and propose new train.py or new configurations.
     */
    troubleshootAndIterate(projectId: string, results: any[]): Promise<{
        needsIteration: boolean;
        newPlan?: any;
    }>;
}
