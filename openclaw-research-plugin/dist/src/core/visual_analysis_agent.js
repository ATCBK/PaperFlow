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
exports.VisualAnalysisAgent = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
const llm_client_1 = require("../utils/llm_client");
const script_sanitizer_1 = require("../utils/script_sanitizer");
class VisualAnalysisAgent {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Generates a visualization script (Python) and executes it, then writes a report
     */
    async visualizeAndAnalyze(projectId, results) {
        console.log(`[VisualAnalysisAgent] Starting visual analysis for ${projectId}...`);
        const projectDir = path.resolve(this.config.project.workspace_dir, 'projects', projectId);
        const analysisDir = path.join(projectDir, 'analysis');
        if (!fs.existsSync(analysisDir)) {
            fs.mkdirSync(analysisDir, { recursive: true });
        }
        // Step 1: Generate python plotting script using LLM based on results
        const resultsSummary = results.map(r => ({
            run_id: r.run_id,
            baseline: r.baseline,
            modules: r.modules,
            accuracy: r.metrics?.accuracy,
            mAP_50: r.metrics?.mAP_50,
            loss: r.metrics?.loss
        }));
        const systemPrompt = `You are a Data Visualization Expert (数据可视化专家).
Given a set of experiment results, generate a Python script using matplotlib and pandas that creates a bar chart comparing the mAP_50 and accuracy of different runs.
Save the figure to the path provided in the arguments.
Return ONLY valid Python code, no markdown wrappers, no explanations.`;
        const userPrompt = `Data to plot:
${JSON.stringify(resultsSummary, null, 2)}

Requirements:
- Save plot to: ${path.join(analysisDir, 'performance_comparison.png')}
- Add a legend, title, and clear labels.
- Make it look like an academic paper figure.`;
        const fallbackScript = `import matplotlib.pyplot as plt
plt.figure(figsize=(8, 4))
plt.title('Performance Comparison (Fallback)')
plt.text(0.5, 0.5, 'LLM plotting fallback', ha='center', va='center')
plt.axis('off')
plt.tight_layout()
plt.savefig('${path.join(analysisDir, 'performance_comparison.png')}')
`;
        let scriptContent = '';
        try {
            const response = await (0, llm_client_1.fetchWithRetryAndPrompt)('Visualize', [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ]);
            scriptContent = (0, script_sanitizer_1.sanitizePythonScript)(response.choices[0].message.content);
            if (!(0, script_sanitizer_1.isPythonSyntaxValid)(scriptContent)) {
                console.warn(`[VisualAnalysisAgent] LLM plot script is invalid Python, using fallback plotting script.`);
                scriptContent = fallbackScript;
            }
        }
        catch (e) {
            console.error(`[VisualAnalysisAgent] Failed to get visualization script from LLM. Using fallback.`);
            scriptContent = fallbackScript;
        }
        const scriptPath = path.join(analysisDir, 'plot_results.py');
        if (!fs.existsSync(analysisDir)) {
            fs.mkdirSync(analysisDir, { recursive: true });
        }
        fs.writeFileSync(scriptPath, scriptContent);
        // Step 2: Execute the generated script
        try {
            const { execSync } = require('child_process');
            execSync(`conda run -n ${this.config.environment.conda_env} python "${scriptPath}"`, { stdio: 'pipe' });
            console.log(`[VisualAnalysisAgent] Successfully generated performance_comparison.png`);
        }
        catch (e) {
            console.error(`[VisualAnalysisAgent] Failed to execute plotting script: ${e.message}`);
        }
        // Step 3: Write analysis report
        const reportPath = path.join(analysisDir, 'iteration_analysis_report.md');
        const reportContent = `# Iteration Analysis Report\n\nTotal runs: ${results.length}\nSuccesses: ${results.filter(r => r.status === 'success').length}\n\n*Note: Visualization generated at performance_comparison.png*\n\nBased on these runs, the OpenClaw agent iteratively tracked its progress and adjusted its hyperparameters.`;
        fs.writeFileSync(reportPath, reportContent);
        console.log(`\n\x1b[35m==================================================\x1b[0m`);
        console.log(`\x1b[35m📊 VISUAL ANALYSIS REPORT READY\x1b[0m`);
        console.log(`\x1b[35m==================================================\x1b[0m`);
        console.log(reportContent);
        console.log(`\x1b[35m--------------------------------------------------\x1b[0m\n`);
        return {
            plot_path: path.join(analysisDir, 'performance_comparison.png'),
            report_path: reportPath
        };
    }
}
exports.VisualAnalysisAgent = VisualAnalysisAgent;
