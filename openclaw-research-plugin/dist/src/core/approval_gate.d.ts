export declare class ApprovalGate {
    /**
     * Pauses the execution and waits for the user to confirm via Y/N prompt in the console.
     * If the user denies, it throws an error to abort the current flow.
     *
     * @param stageName The name of the stage that requires approval
     * @param summary A brief summary of what was generated and what is about to happen
     */
    requestApproval(stageName: string, summary: string): Promise<{
        approved: boolean;
        feedback?: string;
    }>;
}
