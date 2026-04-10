export declare class SubmissionBundler {
    private config;
    /**
     * Packages source code, PDF, and configurations into a final ZIP file for submission.
     */
    bundle(projectId: string): Promise<{
        bundlePath: string;
        message: string;
    }>;
}
