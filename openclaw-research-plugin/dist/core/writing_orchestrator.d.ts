export declare class WritingOrchestrator {
    draft(results: any, literature: any): Promise<{
        draft_path: string;
        draft_content: string;
        message: string;
    }>;
}
