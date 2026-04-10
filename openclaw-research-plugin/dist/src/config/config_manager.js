"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const yaml = __importStar(require("yaml"));
class ConfigManager {
    static instance;
    config;
    configPath;
    constructor() {
        // 默认从项目根目录读取 config.yaml
        this.configPath = path.join(process.cwd(), 'config.yaml');
        this.config = this.loadConfig();
    }
    static getInstance() {
        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }
        return ConfigManager.instance;
    }
    loadConfig() {
        if (!fs.existsSync(this.configPath)) {
            console.warn(`[ConfigManager] Config file not found at ${this.configPath}. Generating default config.yaml...`);
            this.generateDefaultConfig();
        }
        try {
            const fileContents = fs.readFileSync(this.configPath, 'utf8');
            const parsedConfig = yaml.parse(fileContents);
            return this.validateAndMergeConfig(parsedConfig);
        }
        catch (e) {
            throw new Error(`[ConfigManager] Failed to parse config.yaml: ${e.message}`);
        }
    }
    validateAndMergeConfig(parsed) {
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
    generateDefaultConfig() {
        const defaultConfig = {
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
    get() {
        return this.config;
    }
}
exports.ConfigManager = ConfigManager;
