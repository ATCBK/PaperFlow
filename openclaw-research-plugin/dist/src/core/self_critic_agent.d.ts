export declare class SelfCriticAgent {
    private config;
    /**
     * Internal self-review mechanism before presenting to the human user.
     */
    review(projectId: string, stageName: string, contentToReview: string, memoryContext?: string): Promise<{
        approved: boolean;
        critique?: string;
    }>;
}
