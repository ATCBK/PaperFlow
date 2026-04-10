import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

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

export class ConfigManager {
  private static instance: ConfigManager;
  private config: ConfigSchema;
  private configPath: string;

  private constructor() {
    // 默认从项目根目录读取 config.yaml
    this.configPath = path.join(process.cwd(), 'config.yaml');
    this.config = this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): ConfigSchema {
    if (!fs.existsSync(this.configPath)) {
      console.warn(`[ConfigManager] Config file not found at ${this.configPath}. Generating default config.yaml...`);
      this.generateDefaultConfig();
    }

    try {
      const fileContents = fs.readFileSync(this.configPath, 'utf8');
      const parsedConfig = yaml.parse(fileContents);
      return this.validateAndMergeConfig(parsedConfig);
    } catch (e: any) {
      throw new Error(`[ConfigManager] Failed to parse config.yaml: ${e.message}`);
    }
  }

  private validateAndMergeConfig(parsed: any): ConfigSchema {
    // 提供默认的回退值，确保向后兼容
    return {
      llm: {
        api_url: parsed?.llm?.api_url || 'https://api.openai.com/v1/chat/completions',
        model_path: parsed?.llm?.model_path || 'openai/gpt-5.3-codex',
        model_name: parsed?.llm?.model_name || 'gpt-5.3-codex',
      },
      vlm: {
        api_url: parsed?.vlm?.api_url || 'https://api.openai.com/v1/chat/completions',
        model_name: parsed?.vlm?.model_name || 'openai/MiniMax-M2.5',
      },
      environment: {
        conda_env: parsed?.environment?.conda_env || 'vllm-cu130',
        sudo_pass_path: parsed?.environment?.sudo_pass_path || path.join(process.cwd(), 'sudo_pass.txt'),
        skip_env_install: parsed?.environment?.skip_env_install === true,
      },
      project: {
        workspace_dir: parsed?.project?.workspace_dir || path.join(process.cwd(), 'example/workspace'),
      },
      experiment_policy: {
        min_runs: parsed?.experiment_policy?.min_runs || 10,
        min_paper_pages: parsed?.experiment_policy?.min_paper_pages || 7,
        require_visualizations: parsed?.experiment_policy?.require_visualizations !== false,
        min_visualizations: parsed?.experiment_policy?.min_visualizations || 8,
        min_tables: parsed?.experiment_policy?.min_tables || 8,
        min_citations: parsed?.experiment_policy?.min_citations || 15
      }
    };
  }

  private generateDefaultConfig() {
    const defaultConfig: ConfigSchema = {
      llm: {
        api_url: 'https://api.openai.com/v1/chat/completions',
        model_path: 'openai/gpt-5.3-codex',
        model_name: 'gpt-5.3-codex',
      },
      vlm: {
        api_url: 'https://api.openai.com/v1/chat/completions',
        model_name: 'openai/MiniMax-M2.5',
      },
      environment: {
        conda_env: 'vllm-cu130',
        sudo_pass_path: 'sudo_pass.txt', // 相对路径
        skip_env_install: true,
      },
      project: {
        workspace_dir: 'example/workspace', // 相对路径
      },
      experiment_policy: {
        min_runs: 10,
        min_paper_pages: 7,
        require_visualizations: true,
        min_visualizations: 8,
        min_tables: 8,
        min_citations: 15
      }
    };
    fs.writeFileSync(this.configPath, yaml.stringify(defaultConfig), 'utf8');
    console.log(`[ConfigManager] Default config.yaml created at ${this.configPath}`);
  }

  public get(): ConfigSchema {
    return this.config;
  }
}
