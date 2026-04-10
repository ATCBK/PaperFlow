export declare class LiteratureScout {
    private config;
    /**
     * Scans literature and produces realistic topic landscapes, SOTA summaries,
     * and module pools as markdown and json files inside the workspace.
     *
     * This implementation makes a REAL call to the local vLLM server.
     */
    scan(projectId: string, topic: string): Promise<{
        landscapePath: string;
        baselinePath: string;
        modulePath: string;
        baselines: any;
        modules: any;
    }>;
}
