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
exports.WritingOrchestrator = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class WritingOrchestrator {
    async draft(results, literature) {
        console.log('[WritingOrchestrator] Drafting paper based on results and literature');
        const draft = `\\documentclass{article}
\\usepackage[utf8]{inputenc}
\\usepackage{graphicx}

\\title{Automated Research Report}
\\author{OpenClaw Research Plugin}

\\begin{document}

\\maketitle

\\begin{abstract}
This paper presents an automated evaluation of ${literature?.topicLandscape ? 'various topics' : 'baselines'}. We achieved a peak accuracy of ${(Math.max(...results.results.map((r) => r.metrics?.accuracy || 0)) * 100).toFixed(2)}%.
\\end{abstract}

\\section{Introduction}
Based on the topic landscape, we identified several limitations in existing methods.
${literature?.topicLandscape || 'N/A'}

\\section{Methodology}
We composed mature modules into established baselines to evaluate their combined efficacy.

\\section{Experiments}
We ran ${results.total} experiments, with ${results.successes} successful runs and ${results.failures} failures.

\\begin{table}[h]
\\centering
\\begin{tabular}{|l|c|c|}
\\hline
Model & Accuracy & F1 Score \\\\
\\hline
${results.results.filter((r) => r.status === 'success').map((r) => `${r.id} & ${(r.metrics.accuracy * 100).toFixed(2)}\\% & ${(r.metrics.f1 * 100).toFixed(2)}\\% \\\\`).join('\n')}
\\hline
\\end{tabular}
\\caption{Main Results}
\\label{tab:main_results}
\\end{table}

\\section{Conclusion}
Our automated pipeline successfully orchestrated, executed, and analyzed a full research lifecycle.

\\end{document}
`;
        // In a real scenario, this would be written to the project workspace
        const tempDir = path.join(process.cwd(), 'workspace', 'paper');
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        fs.writeFileSync(path.join(tempDir, 'main.tex'), draft);
        return {
            draft_path: path.join(tempDir, 'main.tex'),
            draft_content: draft,
            message: "Draft generated successfully"
        };
    }
}
exports.WritingOrchestrator = WritingOrchestrator;
