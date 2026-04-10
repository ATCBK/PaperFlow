export declare class WritingOrchestrator {
    private fetchVLM;
    private config;
    /**
     * Drafts paper sections using real LLM calls and organizes them into a multi-file LaTeX project.
     */
    draft(projectId: string, results: any, literature: any, memoryContext?: string): Promise<{
        draft_path: string;
        message: string;
    }>;
}
