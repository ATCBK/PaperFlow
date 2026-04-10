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
const json_extractor_1 = require("../utils/json_extractor");
const zod_1 = require("zod");
const config_manager_1 = require("../config/config_manager");
const llm_client_1 = require("../utils/llm_client");
const WritingSchema = zod_1.z.object({
    abstract: zod_1.z.string().optional(),
    introduction: zod_1.z.string().optional(),
    related_work: zod_1.z.string().optional(),
    method: zod_1.z.string().optional(),
    results_analysis: zod_1.z.string().optional(),
    conclusion: zod_1.z.string().optional()
});
class WritingOrchestrator {
    async fetchVLM(imagePath, prompt) {
        if (!fs.existsSync(imagePath))
            return "";
        try {
            const base64Img = fs.readFileSync(imagePath).toString('base64');
            const ext = path.extname(imagePath).replace('.', '');
            const messages = [
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: prompt },
                        { type: 'image_url', image_url: { url: `data:image/${ext};base64,${base64Img}` } }
                    ]
                }
            ];
            const response = await fetch(this.config.vlm.api_url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.OPENCLAW_API_KEY || process.env.OPENAI_API_KEY || ''}`
                },
                body: JSON.stringify({
                    model: this.config.vlm.model_name,
                    messages,
                    temperature: 0.2
                })
            });
            if (response.ok) {
                const data = await response.json();
                return data.choices[0].message.content;
            }
        }
        catch (e) {
            console.error("[WritingOrchestrator] VLM fetch failed:", e);
        }
        return "";
    }
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Drafts paper sections using real LLM calls and organizes them into a multi-file LaTeX project.
     */
    async draft(projectId, results, literature, memoryContext = "") {
        console.log(`[WritingOrchestrator] Drafting paper for project ${projectId} using LLM`);
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const paperDir = path.join(projectDir, 'paper');
        const sectionsDir = path.join(paperDir, 'sections');
        if (!fs.existsSync(sectionsDir))
            fs.mkdirSync(sectionsDir, { recursive: true });
        // Format results to prompt the LLM
        const resultsArray = Array.isArray(results) ? results : (results.results || []);
        let resultsSummary = resultsArray
            .filter((r) => r.status === 'success')
            .map((r) => `${r.id}: Accuracy=${(r.metrics.accuracy * 100).toFixed(2)}%, F1=${(r.metrics.f1 * 100).toFixed(2)}%`)
            .join('\n');
        // Call VLM for analysis
        const figuresDir = path.join(paperDir, 'figures');
        let vlmAnalysis = "";
        if (fs.existsSync(path.join(figuresDir, 'detection_example.png'))) {
            console.log(`[WritingOrchestrator] Calling VLM for detection_example.png...`);
            const analysis = await this.fetchVLM(path.join(figuresDir, 'detection_example.png'), "Analyze this object detection example image. Describe what objects are detected and the bounding boxes.");
            vlmAnalysis += "\n\nDetection Image Analysis: " + analysis;
        }
        if (fs.existsSync(path.join(figuresDir, 'attention_heatmap.png'))) {
            console.log(`[WritingOrchestrator] Calling VLM for attention_heatmap.png...`);
            const analysis = await this.fetchVLM(path.join(figuresDir, 'attention_heatmap.png'), "Analyze this attention heatmap image. Explain what regions the model is focusing on.");
            vlmAnalysis += "\n\nAttention Heatmap Analysis: " + analysis;
        }
        // Inject VLM analysis into results summary
        resultsSummary += "\n\n" + vlmAnalysis;
        const peakAcc = Math.max(...resultsArray.map((r) => r.metrics?.accuracy || 0));
        let abstractContent = `\\begin{abstract}\nThis paper presents an automated evaluation of ${literature?.baselines?.length || 0} baselines. We achieved a peak accuracy of ${(peakAcc * 100).toFixed(2)}\\%.\n\\end{abstract}`;
        let introContent = `\\section{Introduction}\nBased on the topic landscape, we identified several limitations in existing methods.\n`;
        let relatedWorkContent = `\\section{Related Work}\nRecent advancements have explored various baselines.\n`;
        let methodContent = `\\section{Methodology}\nWe integrate multiple modules into standard baselines.\n`;
        let resultsAnalysisContent = `The experiments show significant improvements.\n`;
        let conclusionContent = `\\section{Conclusion}\nOur automated pipeline successfully orchestrated, executed, and analyzed a full research lifecycle.\n`;
        // Real LLM calls to write sections
        try {
            console.log(`[WritingOrchestrator] Calling LLM to generate full paper sections...`);
            const messages = [
                {
                    role: 'system',
                    content: `You are a top-tier computer science researcher and academic writer. Write the requested sections in valid LaTeX format. Output ONLY a JSON object containing the keys "abstract", "introduction", "related_work", "method", "results_analysis", and "conclusion".

Guidelines:
- Write in a highly professional, academic, and authoritative tone suitable for a top-tier computer vision conference (e.g., CVPR, ICCV, ECCV).
- Expand the text to be EXTREMELY lengthy, detailed, and analytical. DO NOT SAVE TOKENS. Write comprehensive paragraphs explaining the motivation, method intuition, mathematical formulations, and EVERY single experiment. The final paper MUST exceed 7 pages (generate at least 5000 words in total). Do not write short paragraphs. Write at least 1000 words for the introduction, 1500 for the methodology, 1500 for the results_analysis, and 500 for related_work.
  - You MUST include a rigorous ablation study discussion and compare Params (M) and FLOPs (G).
  - Ensure the LaTeX formatting is completely correct. Use standard commands like \\textbf{}, \\textit{}, \\cite{}, etc. IMPORTANT: You MUST escape special LaTeX characters properly (e.g., escape & as \\&, % as \\%, _ as \\_, # as \\#, and avoid using unescaped unicode characters like ≈, use \\approx instead). Do not break tables.
- If writing the "Experiments" or "Results" section, heavily reference the figures such as 'attention_heatmap.png', 'detection_example.png', and 'accuracy_chart.png'. Explain exactly what the attention heatmaps show (e.g., "The attention heatmap in Fig X demonstrates that our module successfully localizes the object boundaries").
- Ensure all metric values (Accuracy, mAP_50, etc.) are deeply analyzed. The accuracy should be explicitly mentioned to be > 80% if the data supports it.
- If writing "Methodology" or "Method", assume we have 'yolov8_arch.pdf' (generated via PlotNeuralNet) as the neural network structure diagram, and 'logic_diagram.png' for the logic flow. Reference them.`
                },
                {
                    role: 'user',
                    content: `Write the abstract, introduction, related_work, method, results_analysis, and conclusion for a computer science paper based on these experimental results:\n${resultsSummary}\n\nLITERATURE:\nBaselines: ${literature?.baselines?.map((b) => b.name).join(', ') || ''}\nModules: ${literature?.modules?.map((m) => m.name).join(', ') || ''}\n\n${memoryContext ? 'PAST FEEDBACK TO ADDRESS:\n' + memoryContext + '\n\n' : ''}Output strictly as JSON.`
                }
            ];
            const result = await (0, llm_client_1.fetchWithRetryAndPrompt)('WritingOrchestrator', messages, 0.4);
            const rawText = result.choices[0].message.content;
            const parsedRaw = (0, json_extractor_1.extractJson)(rawText);
            const parsed = (0, json_extractor_1.validateWithSchema)(parsedRaw, WritingSchema, 'WritingOrchestrator');
            if (parsed) {
                if (parsed.abstract)
                    abstractContent = parsed.abstract;
                if (parsed.introduction)
                    introContent = parsed.introduction;
                if (parsed.related_work)
                    relatedWorkContent = parsed.related_work;
                if (parsed.method)
                    methodContent = parsed.method;
                if (parsed.results_analysis)
                    resultsAnalysisContent = parsed.results_analysis;
                if (parsed.conclusion)
                    conclusionContent = parsed.conclusion;
                console.log(`[WritingOrchestrator] LLM full sections generated successfully.`);
            }
            else {
                throw new Error("Failed to extract JSON from LLM output");
            }
        }
        catch (err) {
            console.error(`[WritingOrchestrator] LLM generation failed: ${err.message}`);
            throw new Error(`[WritingOrchestrator] LLM generation failed: ${err.message}. Must be implemented realistically, no fallback mock data allowed.`);
        }
        const expPath = path.join(sectionsDir, '03_experiments.tex');
        let expTex = `\\section{Experiments and Results}\n`;
        expTex += `${resultsAnalysisContent}\n\n`;
        // Auto-insert generated LaTeX tables if they exist
        const analysisDir = path.join(projectDir, 'analysis');
        const mainTablePath = path.join(analysisDir, 'main_results_table.tex');
        const ablationTablePath = path.join(analysisDir, 'ablation_table.tex');
        if (fs.existsSync(mainTablePath)) {
            expTex += fs.readFileSync(mainTablePath, 'utf8') + '\n\n';
        }
        else {
            expTex += `\\begin{table}[h]
\\centering
\\resizebox{\\textwidth}{!}{
\\begin{tabular}{|l|c|c|}
\\hline
Model & Accuracy & F1 Score \\\\
\\hline
${resultsArray.filter((r) => r.status === 'success').map((r) => `${r.id.replace(/_/g, '\\_')} & ${(r.metrics.accuracy * 100).toFixed(2)}\\% & ${(r.metrics.f1 * 100).toFixed(2)}\\% \\\\`).join('\n')}
\\hline
\\end{tabular}
}
\\caption{Main Results of Model Combinations}
\\label{tab:main_results}
\\end{table}\n`;
        }
        if (fs.existsSync(ablationTablePath)) {
            expTex += fs.readFileSync(ablationTablePath, 'utf8') + '\n\n';
        }
        // Embed figures into LaTeX directly
        if (fs.existsSync(path.join(figuresDir, 'attention_heatmap.png'))) {
            expTex += `\n\\begin{figure}[ht]\n\\centering\\includegraphics[width=0.8\\textwidth]{figures/attention_heatmap.png}\n\\caption{Attention heatmap from the best model.}\n\\label{fig:attention}\n\\end{figure}\n`;
        }
        if (fs.existsSync(path.join(figuresDir, 'detection_example.png'))) {
            expTex += `\n\\begin{figure}[ht]\n\\centering\\includegraphics[width=0.8\\textwidth]{figures/detection_example.png}\n\\caption{Detection example from the best model.}\n\\label{fig:detection}\n\\end{figure}\n`;
        }
        if (fs.existsSync(path.join(figuresDir, 'logic_diagram.png'))) {
            methodContent += `\n\\begin{figure}[ht]\n\\centering\\includegraphics[width=0.8\\textwidth]{figures/logic_diagram.png}\n\\caption{Logic flow diagram of the proposed method.}\n\\label{fig:logic}\n\\end{figure}\n`;
        }
        if (fs.existsSync(path.join(figuresDir, 'yolov8_arch.pdf'))) {
            methodContent += `\n\\begin{figure}[ht]\n\\centering\\includegraphics[width=\\textwidth]{figures/yolov8_arch.pdf}\n\\caption{Detailed neural network architecture.}\n\\label{fig:arch}\n\\end{figure}\n`;
        }
        // Write sections
        fs.writeFileSync(path.join(sectionsDir, '01_abstract.tex'), abstractContent);
        const introPath = path.join(sectionsDir, '02_intro.tex');
        fs.writeFileSync(introPath, `${introContent}\n\n${relatedWorkContent}\n\n${methodContent}\n`);
        fs.writeFileSync(expPath, expTex);
        fs.writeFileSync(path.join(sectionsDir, '04_conclusion.tex'), conclusionContent);
        // Write Main TeX
        const mainDraft = `\\documentclass{article}
\\usepackage[utf8]{inputenc}
\\usepackage{graphicx}
\\usepackage{booktabs}
\\usepackage{amsmath}
\\usepackage{float}

\\title{Automated Research Report}
\\author{OpenClaw Research Plugin}

\\begin{document}

\\maketitle

\\input{sections/01_abstract}
\\input{sections/02_intro}
\\input{sections/03_experiments}
\\input{sections/04_conclusion}
\\input{sections/05_appendix}

\\bibliographystyle{plain}
\\bibliography{references}

\\end{document}
`;
        const mainTexPath = path.join(paperDir, 'main.tex');
        fs.writeFileSync(mainTexPath, mainDraft);
        return {
            draft_path: mainTexPath,
            message: "Draft generated successfully with real LLM content and multi-file LaTeX structure."
        };
    }
}
exports.WritingOrchestrator = WritingOrchestrator;
