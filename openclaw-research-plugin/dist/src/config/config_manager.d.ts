interface ConfigSchema {
    llm: {
        api_url: string;
        model_path: string;
        model_name: string;
    };
    vlm: {
        api_url: string;
        model_name: string;
    };
    environment: {
        conda_env: string;
        sudo_pass_path: string;
        skip_env_install: boolean;
    };
    project: {
        workspace_dir: string;
    };
    experiment_policy: {
        min_runs: number;
        min_paper_pages: number;
        require_visualizations: boolean;
        min_visualizations: number;
        min_tables: number;
        min_citations: number;
    };
}
export declare class ConfigManager {
    private static instance;
    private config;
    private configPath;
    private constructor();
    static getInstance(): ConfigManager;
    private loadConfig;
    private validateAndMergeConfig;
    private generateDefaultConfig;
    get(): ConfigSchema;
}
export {};
