export declare class AppendixSelector {
    private config;
    /**
     * Generates appendix content by selecting supplementary details
     * such as extra experimental results or implementation details.
     */
    select(projectId: string, results: any): Promise<{
        appendixPath: string;
        message: string;
    }>;
}
