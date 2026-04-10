export declare class MethodComposer {
    private config;
    /**
     * Generates candidate methods by combining baselines with modules
     * and saves the output to the workspace.
     */
    compose(projectId: string, baselines: any[], modules: any[]): Promise<{
        candidateMethodsPath: string;
        methodOptionsPath: string;
        candidates: {
            method_id: string;
            baseline_name: any;
            modules: any[];
            rationale: string;
            expected_gain: string;
            compute_cost: string;
            implementation_risk: string;
            priority: string;
        }[];
    }>;
}
