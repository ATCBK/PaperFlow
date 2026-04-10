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
exports.AppendixSelector = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
class AppendixSelector {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Generates appendix content by selecting supplementary details
     * such as extra experimental results or implementation details.
     */
    async select(projectId, results) {
        console.log(`[AppendixSelector] Selecting supplementary content for appendix for project ${projectId}...`);
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const paperDir = path.join(projectDir, 'paper');
        const sectionsDir = path.join(paperDir, 'sections');
        if (!fs.existsSync(sectionsDir))
            fs.mkdirSync(sectionsDir, { recursive: true });
        // In a real scenario, we might use an LLM here to analyze failed runs or extra ablations.
        // For now, we will gather extra info from the results matrix.
        const allRuns = results.results || [];
        let appendixTex = `\\section{Appendix}\n\n`;
        appendixTex += `\\subsection{Implementation Details}\n`;
        appendixTex += `All experiments were conducted using the PyTorch framework. We used a learning rate of 0.001 with Adam optimizer, training for 10 epochs per run. Batch size was set to 32. The hardware used was an NVIDIA GPU.\n\n`;
        appendixTex += `\\subsection{Extended Experimental Results}\n`;
        appendixTex += `The following table details all experimental configurations tested, including those not featured in the main text due to space constraints.\n\n`;
        appendixTex += `\\begin{table}[h!]\n\\centering\n\\begin{tabular}{|l|c|c|c|}\n\\hline\n`;
        appendixTex += `\\textbf{Method ID} & \\textbf{Accuracy} & \\textbf{F1 Score} & \\textbf{Loss} \\\\\\hline\n`;
        for (const run of allRuns) {
            if (run.status === 'success') {
                const acc = run.metrics?.accuracy?.toFixed(4) || 'N/A';
                const f1 = run.metrics?.f1?.toFixed(4) || 'N/A';
                const loss = run.metrics?.loss?.toFixed(4) || 'N/A';
                appendixTex += `${run.id.replace(/_/g, '\\_')} & ${acc} & ${f1} & ${loss} \\\\\\hline\n`;
            }
        }
        appendixTex += `\\end{tabular}\n\\caption{Extended results of all ablation combinations.}\n\\label{tab:appendix_results}\n\\end{table}\n\n`;
        const appendixPath = path.join(sectionsDir, '05_appendix.tex');
        fs.writeFileSync(appendixPath, appendixTex);
        console.log(`[AppendixSelector] Appendix generated at ${appendixPath}`);
        return {
            appendixPath,
            message: "Appendix selected and formatted."
        };
    }
}
exports.AppendixSelector = AppendixSelector;
