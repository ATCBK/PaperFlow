export declare class ExperimentPlanner {
    plan(methods: any[], baselines: any[]): Promise<{
        matrix: {
            id: string;
            baseline: any;
            modules: any[];
            seed: number;
        }[];
        planYaml: string;
        estimated_gpu_hours: number;
    }>;
}
