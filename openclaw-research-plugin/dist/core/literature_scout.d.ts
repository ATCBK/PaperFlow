export declare class LiteratureScout {
    /**
     * Scans literature and produces realistic topic landscapes, SOTA summaries,
     * and module pools as markdown and json files inside the workspace.
     */
    scan(projectId: string, topic: string): Promise<{
        landscapePath: string;
        baselinePath: string;
        modulePath: string;
        candidateMethodsPath: string;
        baselines: {
            id: string;
            name: string;
            framework: string;
            accuracy: number;
            reference: string;
        }[];
        modules: {
            id: string;
            name: string;
            category: string;
            expected_effect: string;
        }[];
        candidates: {
            id: string;
            module: string;
            category: string;
            rationale: string;
        }[];
    }>;
}
