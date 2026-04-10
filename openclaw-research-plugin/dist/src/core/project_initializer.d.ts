export declare class ProjectInitializer {
    private config;
    init(projectId: string, topic: string): Promise<{
        projectId: string;
        baseDir: string;
        message: string;
    }>;
}
