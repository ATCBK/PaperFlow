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
exports.ProjectInitializer = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class ProjectInitializer {
    async init(projectId, topic) {
        const baseDir = path.join(process.cwd(), 'workspace', 'projects', projectId);
        // Create standard directory structure
        const dirs = [
            'user_input',
            'dataset/raw', 'dataset/processed', 'dataset/splits',
            'literature/search_results', 'literature/pdfs', 'literature/parsed', 'literature/notes',
            'methods/method_cards',
            'experiments/runs',
            'analysis/figures', 'analysis/captions',
            'paper/sections', 'paper/figures', 'paper/tables', 'paper/appendix', 'paper/build',
            'refs/library',
            'reports',
            'cache', 'logs', 'exports'
        ];
        dirs.forEach(dir => {
            fs.mkdirSync(path.join(baseDir, dir), { recursive: true });
        });
        // Write initial project.yaml
        const projectYaml = `project_id: ${projectId}
project_name: ${projectId}
field: computer_science
task_type: ${topic}
objective: "Auto-generated research project"
target_output: journal_paper
innovation_mode: mature_module_composition
user_constraints:
  max_gpu_hours: 24
  preferred_framework: pytorch
  require_latex: true
  language: zh
`;
        fs.writeFileSync(path.join(baseDir, 'project.yaml'), projectYaml);
        return { projectId, baseDir, message: "Project initialized successfully" };
    }
}
exports.ProjectInitializer = ProjectInitializer;
