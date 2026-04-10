export declare class CitationManager {
    private config;
    /**
     * Generates a realistic BibTeX file using the local vLLM server based on the literature pool.
     */
    generate(projectId: string, literature: any): Promise<{
        bibPath: string;
        message: string;
    }>;
    private injectCitationsIntoDraft;
}
