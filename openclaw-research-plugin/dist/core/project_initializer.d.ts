export declare class ProjectInitializer {
    init(projectId: string, topic: string): Promise<{
        projectId: string;
        baseDir: string;
        message: string;
    }>;
}
