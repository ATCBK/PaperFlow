export declare class ExperimentPlanner {
    private config;
    plan(projectId: string, methods: any[], baselines: any[]): Promise<{
        projectId: string;
        matrix: any[];
        planYaml: string;
        estimated_gpu_hours: number;
    }>;
}
