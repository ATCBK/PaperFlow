export declare class VisualAnalysisAgent {
    private config;
    /**
     * Generates a visualization script (Python) and executes it, then writes a report
     */
    visualizeAndAnalyze(projectId: string, results: any[]): Promise<any>;
}
