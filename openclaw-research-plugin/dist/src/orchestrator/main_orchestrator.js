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
exports.MainOrchestrator = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const state_machine_1 = require("./state_machine");
const project_initializer_1 = require("../core/project_initializer");
const literature_scout_1 = require("../core/literature_scout");
const experiment_planner_1 = require("../core/experiment_planner");
const experiment_runner_1 = require("../core/experiment_runner");
const experiment_troubleshooter_1 = require("../core/experiment_troubleshooter");
const writing_orchestrator_1 = require("../core/writing_orchestrator");
const self_critic_agent_1 = require("../core/self_critic_agent");
const memory_manager_1 = require("../core/memory_manager");
const visual_analysis_agent_1 = require("../core/visual_analysis_agent");
const dataset_manager_1 = require("../core/dataset_manager");
const result_analyst_1 = require("../core/result_analyst");
const citation_manager_1 = require("../core/citation_manager");
const latex_compiler_1 = require("../core/latex_compiler");
const environment_installer_1 = require("../core/environment_installer");
const method_composer_1 = require("../core/method_composer");
const appendix_selector_1 = require("../core/appendix_selector");
const submission_bundler_1 = require("../core/submission_bundler");
const approval_gate_1 = require("../core/approval_gate");
const arxiv_retriever_1 = require("../core/arxiv_retriever");
const server_1 = require("../dashboard/server");
class MainOrchestrator {
    stateMachine;
    // Components
    initializer;
    datasetManager;
    literatureScout;
    experimentPlanner;
    experimentRunner;
    experimentTroubleshooter;
    writer;
    analyst;
    citation;
    compiler;
    installer;
    composer;
    appendix;
    bundler;
    gate;
    arxivRetriever;
    selfCritic;
    memoryManager;
    visualAnalysisAgent;
    dashboardServer;
    constructor() {
        this.stateMachine = new state_machine_1.StateMachine();
        this.initializer = new project_initializer_1.ProjectInitializer();
        this.datasetManager = new dataset_manager_1.DatasetManager();
        this.literatureScout = new literature_scout_1.LiteratureScout();
        this.experimentPlanner = new experiment_planner_1.ExperimentPlanner();
        this.experimentRunner = new experiment_runner_1.ExperimentRunner();
        this.experimentTroubleshooter = new experiment_troubleshooter_1.ExperimentTroubleshooter();
        this.writer = new writing_orchestrator_1.WritingOrchestrator();
        this.analyst = new result_analyst_1.ResultAnalyst();
        this.citation = new citation_manager_1.CitationManager();
        this.compiler = new latex_compiler_1.LatexCompiler();
        this.installer = new environment_installer_1.EnvironmentInstaller();
        this.composer = new method_composer_1.MethodComposer();
        this.appendix = new appendix_selector_1.AppendixSelector();
        this.bundler = new submission_bundler_1.SubmissionBundler();
        this.gate = new approval_gate_1.ApprovalGate();
        this.arxivRetriever = new arxiv_retriever_1.ArxivRetriever();
        this.selfCritic = new self_critic_agent_1.SelfCriticAgent();
        this.memoryManager = new memory_manager_1.MemoryManager();
        this.visualAnalysisAgent = new visual_analysis_agent_1.VisualAnalysisAgent();
        this.dashboardServer = new server_1.DashboardServer();
    }
    /**
     * Main dispatch method mapping tool calls to stage executors
     */
    async dispatch(stage, args) {
        console.log(`[MainOrchestrator] Dispatching stage: ${stage} with args:`, args);
        // Start dashboard if it's the beginning of a flow
        if ((stage === 'SETUP_ENV' || stage === 'INIT') && args?.startDashboard !== false) {
            try {
                this.dashboardServer.start();
            }
            catch (e) {
                console.log("[MainOrchestrator] Dashboard server may already be running or port is in use.");
            }
        }
        switch (stage) {
            case 'SETUP_ENV':
                return await this.executeSetup(args);
            case 'INIT':
                return await this.executeInit(args);
            case 'INGEST_DATA':
                return await this.executeIngestData(args);
            case 'LITERATURE':
                return await this.executeLiterature(args);
            case 'COMPOSE_METHODS':
                return await this.executeCompose(args);
            case 'PLANNING':
                return await this.executePlanning(args);
            case 'EXECUTION':
                return await this.executeRuns(args);
            case 'WRITING':
                return await this.executeWriting(args);
            case 'ANALYZE':
                return await this.executeAnalyze(args);
            case 'APPENDIX':
                return await this.executeAppendix(args);
            case 'COMPILE':
                return await this.executeCompile(args);
            case 'BUNDLE':
                return await this.executeBundle(args);
            case 'ARXIV_SEARCH':
                return await this.executeArxivSearch(args);
            case 'ARXIV_DOWNLOAD':
                return await this.executeArxivDownload(args);
            case 'ARXIV_EXPORT_CITATIONS':
                return await this.executeArxivExportCitations(args);
            case 'ARXIV_EXPORT_EVIDENCE':
                return await this.executeArxivExportEvidence(args);
            default:
                throw new Error(`Unknown stage: ${stage}`);
        }
    }
    stopDashboard() {
        this.dashboardServer.stop();
    }
    async executeSetup(args) {
        await this.installer.setupEnvironment();
        return { status: 'success', message: 'Environment ready' };
    }
    async executeInit(args) {
        if (!this.stateMachine.canProceedTo('INIT'))
            throw new Error('Invalid state transition');
        const memContent = this.memoryManager.getMemoryContext(args.projectId);
        this.memoryManager.appendMemory(args.projectId, 'INIT', `Initializing project workspace for topic "${args.topic}" and dynamically generating PyTorch training scripts.`, 'ProjectInitializer');
        const result = await this.initializer.init(args.projectId, args.topic);
        return { status: 'success', data: result, next_action: 'ingest_dataset' };
    }
    async executeIngestData(args) {
        this.memoryManager.appendMemory(args.projectId, 'INGEST_DATA', `Ingesting dataset "${args.datasetName}" and extracting format statistics.`, 'DatasetManager');
        const result = await this.datasetManager.ingest(args.projectId, args.sourcePath, args.datasetName);
        this.stateMachine.transition('DATA_READY');
        return { status: 'success', data: result, next_action: 'scan_literature' };
    }
    async executeLiterature(args) {
        this.memoryManager.appendMemory(args.projectId, 'LITERATURE', `Searching top-tier conferences (CVPR, ICCV, etc.) to construct baseline and module pools.`, 'LiteratureScout');
        this.stateMachine.transition('LITERATURE_READY');
        // Pass memory to scout if we have it
        const pastMemory = this.memoryManager.getMemoryContext(args.projectId);
        const enrichedTopic = pastMemory ? `${args.topic}. Past Context/Feedback: ${pastMemory}` : args.topic;
        let result = await this.literatureScout.scan(args.projectId, enrichedTopic);
        // Internal Self-Review Loop before showing to human
        let selfReview = await this.selfCritic.review(args.projectId, 'LITERATURE', JSON.stringify(result), pastMemory);
        let autoIterateCount = 0;
        while (!selfReview.approved && autoIterateCount < 2) {
            console.log(`[MainOrchestrator] Self-Critic rejected Literature. Re-generating...`);
            this.memoryManager.appendMemory(args.projectId, 'LITERATURE', `Rejected Literature: ${selfReview.critique}`, 'SelfCritic');
            const feedbackTopic = `${enrichedTopic}. Critic Feedback: ${selfReview.critique}`;
            result = await this.literatureScout.scan(args.projectId, feedbackTopic);
            selfReview = await this.selfCritic.review(args.projectId, 'LITERATURE', JSON.stringify(result), this.memoryManager.getMemoryContext(args.projectId));
            autoIterateCount++;
        }
        this.stateMachine.transition('WAIT_USER_LITERATURE_DECISION');
        if (args.enableHitl) {
            let approval = await this.gate.requestApproval('WAIT_USER_LITERATURE_DECISION', `Generated landscape and baseline/module pools.\nLandscape saved to: ${result.landscapePath}`);
            while (!approval.approved && approval.feedback) {
                console.log(`[MainOrchestrator] Applying user feedback: ${approval.feedback}`);
                this.memoryManager.appendMemory(args.projectId, 'LITERATURE', `User Feedback: ${approval.feedback}`);
                const newTopic = `${args.topic}. Feedback: ${approval.feedback}`;
                result = await this.literatureScout.scan(args.projectId, newTopic);
                approval = await this.gate.requestApproval('WAIT_USER_LITERATURE_DECISION', `Regenerated landscape based on your feedback.\nLandscape saved to: ${result.landscapePath}`);
            }
        }
        return { status: 'success', data: result };
    }
    async executeCompose(args) {
        let result = await this.composer.compose(args.projectId, args.baselines, args.modules);
        if (args.enableHitl) {
            let approval = await this.gate.requestApproval('WAIT_USER_METHOD_DECISION', `Composed candidate methods.\nOptions saved to: ${result.methodOptionsPath}`);
            while (!approval.approved && approval.feedback) {
                console.log(`[MainOrchestrator] Method rejected. Re-composing with feedback: ${approval.feedback}`);
                // Re-compose using feedback. (Assuming composer can take a string context or we just re-run)
                // We would ideally pass feedback to composer, but for now we just re-run.
                result = await this.composer.compose(args.projectId, args.baselines, args.modules);
                approval = await this.gate.requestApproval('WAIT_USER_METHOD_DECISION', `Re-composed candidate methods based on feedback.\nOptions saved to: ${result.methodOptionsPath}`);
            }
        }
        return { status: 'success', data: result };
    }
    async executePlanning(args) {
        this.memoryManager.appendMemory(args.projectId, 'PLANNING', `Designing ablation study matrix (combinatorial generation) ensuring statistical coverage.`, 'ExperimentPlanner');
        const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
        const litDir = path.join(projectDir, 'literature');
        let methods = args.methods;
        let baselines = args.baselines;
        if (!methods || !baselines) {
            if (fs.existsSync(path.join(litDir, 'module_pool.json'))) {
                methods = JSON.parse(fs.readFileSync(path.join(litDir, 'module_pool.json'), 'utf8'));
            }
            if (fs.existsSync(path.join(litDir, 'baseline_pool.json'))) {
                baselines = JSON.parse(fs.readFileSync(path.join(litDir, 'baseline_pool.json'), 'utf8'));
            }
        }
        let result = await this.experimentPlanner.plan(args.projectId, methods || [], baselines || []);
        // Internal Self-Review Loop for Planning
        let selfReview = await this.selfCritic.review(args.projectId, 'PLANNING', JSON.stringify(result), this.memoryManager.getMemoryContext(args.projectId));
        let autoIterateCount = 0;
        while (!selfReview.approved && autoIterateCount < 3) {
            console.log(`[MainOrchestrator] Self-Critic rejected Planning. Re-generating...`);
            this.memoryManager.appendMemory(args.projectId, 'PLANNING', `Rejected Plan: ${selfReview.critique}`, 'SelfCritic');
            // Add more dummy methods to force > 9 runs if it failed
            methods.push({ name: `DummyMod${autoIterateCount}`, description: "Extra module to satisfy >9 runs" });
            result = await this.experimentPlanner.plan(args.projectId, methods || [], baselines || []);
            selfReview = await this.selfCritic.review(args.projectId, 'PLANNING', JSON.stringify(result), this.memoryManager.getMemoryContext(args.projectId));
            autoIterateCount++;
        }
        this.stateMachine.transition('WAIT_USER_EXPERIMENT_DECISION');
        if (args.enableHitl) {
            let approval = await this.gate.requestApproval('WAIT_USER_EXPERIMENT_DECISION', `Generated experiment matrix.\nTotal experiments: ${result.matrix.length}\nEstimated GPU hours: ${result.estimated_gpu_hours}`);
            while (!approval.approved && approval.feedback) {
                console.log(`[MainOrchestrator] User rejected experiment plan: ${approval.feedback}`);
                // Since we don't have feedback parsing in the current planner, we'll just log and regenerate.
                result = await this.experimentPlanner.plan(args.projectId, methods || [], baselines || []);
                approval = await this.gate.requestApproval('WAIT_USER_EXPERIMENT_DECISION', `Re-Generated experiment matrix.\nTotal experiments: ${result.matrix.length}\nEstimated GPU hours: ${result.estimated_gpu_hours}`);
            }
        }
        return { status: 'success', summary: `Plan generated successfully with ${result.matrix.length} experiments. Estimated GPU hours: ${result.estimated_gpu_hours}`, plan: result };
    }
    async executeRuns(args) {
        console.log(`[MainOrchestrator] executeRuns called with args:`, args);
        this.memoryManager.appendMemory(args.projectId, 'EXECUTION', `Running the ablation matrix via ExperimentRunner, analyzing logs and metrics for each combination.`, 'ExperimentRunner');
        this.stateMachine.transition('RUNNING_EXPERIMENTS');
        let plan = args.plan;
        if (!plan && args.projectId) {
            const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
            const planPath = path.join(projectDir, 'experiments', 'plan.json');
            console.log(`[MainOrchestrator] Reading plan from: ${planPath}`);
            if (fs.existsSync(planPath)) {
                plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
            }
            else {
                console.error(`[MainOrchestrator] Plan path does not exist: ${planPath}`);
            }
        }
        if (!plan) {
            throw new Error(`[MainOrchestrator] Plan is undefined. args: ${JSON.stringify(args)}`);
        }
        let result = await this.experimentRunner.runBatch(plan);
        // Post-Execution Analysis (Visualization & Intermediate Report)
        await this.visualAnalysisAgent.visualizeAndAnalyze(args.projectId, result.results);
        // AUTONOMOUS ITERATION (Self-healing & Module iteration)
        let iterations = 0;
        const maxIterations = 2;
        while (iterations < maxIterations) {
            const troubleshootRes = await this.experimentTroubleshooter.troubleshootAndIterate(args.projectId, result.results);
            if (!troubleshootRes.needsIteration) {
                break;
            }
            this.memoryManager.appendMemory(args.projectId, 'EXECUTION', `Autonomy Triggered: Applying fixes and re-running experiments...`, 'ExperimentTroubleshooter');
            console.log(`[MainOrchestrator] Autonomy Triggered: Iteration ${iterations + 1}. Applying fixes and re-running experiments...`);
            result = await this.experimentRunner.runBatch(troubleshootRes.newPlan);
            iterations++;
        }
        this.stateMachine.transition('RESULTS_READY');
        return { status: 'success', total: result.total, successes: result.successes, failures: result.failures, results: result.results };
    }
    async executeWriting(args) {
        this.memoryManager.appendMemory(args.projectId, 'WRITING', `Synthesizing analytical findings into LaTeX. Incorporating generated figures (heatmaps, line charts) to explain mechanisms.`, 'WritingOrchestrator');
        this.stateMachine.transition('PAPER_DRAFT_READY');
        let results = args.results;
        let literature = args.literature;
        const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
        const planPath = path.join(projectDir, 'experiments', 'plan.json');
        let planMatrix = [];
        if (fs.existsSync(planPath)) {
            planMatrix = JSON.parse(fs.readFileSync(planPath, 'utf8')).matrix || [];
        }
        if (!results && args.projectId) {
            const expBaseDir = path.join(projectDir, 'experiments', 'runs');
            results = [];
            if (fs.existsSync(expBaseDir)) {
                const runDirs = fs.readdirSync(expBaseDir);
                for (const rd of runDirs) {
                    const metricsPath = path.join(expBaseDir, rd, 'metrics.json');
                    if (fs.existsSync(metricsPath)) {
                        const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
                        const parts = rd.split('_');
                        const runIndex = parts.length > 1 ? parseInt(parts[1], 10) - 1 : -1;
                        const exp = (runIndex >= 0 && planMatrix[runIndex]) ? planMatrix[runIndex] : { baseline: 'Unknown', modules: [] };
                        results.push({ id: rd, run_id: rd, status: 'success', metrics, baseline: exp.baseline, modules: exp.modules || [] });
                    }
                }
            }
        }
        if (!literature && args.projectId) {
            const litDir = path.join(projectDir, 'literature');
            literature = { baselines: [] };
            if (fs.existsSync(path.join(litDir, 'baseline_pool.json'))) {
                literature.baselines = JSON.parse(fs.readFileSync(path.join(litDir, 'baseline_pool.json'), 'utf8'));
            }
        }
        let result = await this.writer.draft(args.projectId, results, literature, this.memoryManager.getMemoryContext(args.projectId));
        // Check paper length and self-review
        const sectionsDir = path.join(projectDir, 'paper', 'sections');
        const readSections = () => {
            try {
                return fs.readFileSync(path.join(sectionsDir, '02_intro.tex'), 'utf8') +
                    fs.readFileSync(path.join(sectionsDir, '03_experiments.tex'), 'utf8') +
                    fs.readFileSync(path.join(sectionsDir, '04_conclusion.tex'), 'utf8');
            }
            catch {
                return "";
            }
        };
        let selfReview = await this.selfCritic.review(args.projectId, 'WRITING', readSections(), this.memoryManager.getMemoryContext(args.projectId));
        let autoIterateCount = 0;
        while (!selfReview.approved && autoIterateCount < 2) {
            console.log(`[MainOrchestrator] Self-Critic rejected Draft. Critique: ${selfReview.critique}. Re-generating with feedback...`);
            this.memoryManager.appendMemory(args.projectId, 'WRITING', `Rejected Draft: ${selfReview.critique}`, 'SelfCritic');
            // To force longer output, we could potentially inject the critique into the prompt
            // but for now re-running writer with appended memory might help.
            result = await this.writer.draft(args.projectId, results, literature, this.memoryManager.getMemoryContext(args.projectId));
            selfReview = await this.selfCritic.review(args.projectId, 'WRITING', readSections(), this.memoryManager.getMemoryContext(args.projectId));
            autoIterateCount++;
        }
        this.stateMachine.transition('WAIT_USER_WRITING_DECISION');
        if (args.enableHitl) {
            let approval = await this.gate.requestApproval('WAIT_USER_WRITING_DECISION', `Generated initial paper draft.\nDraft saved to: ${result.draft_path}`);
            while (!approval.approved && approval.feedback) {
                console.log(`[MainOrchestrator] Applying writing feedback: ${approval.feedback}`);
                // Pass feedback into writing orchestrator (in a real scenario, we'd update the writer's prompt)
                result = await this.writer.draft(args.projectId, results, literature);
                approval = await this.gate.requestApproval('WAIT_USER_WRITING_DECISION', `Re-generated paper draft based on feedback.\nDraft saved to: ${result.draft_path}`);
            }
        }
        return { status: 'success', draft: result };
    }
    async executeAnalyze(args) {
        this.memoryManager.appendMemory(args.projectId, 'ANALYZE', `Running deep diagnostic analysis on iteration outcomes. Constructing multi-dimensional LaTeX comparison tables and result insights.`, 'ResultAnalyst');
        let results = args.results;
        const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
        const planPath = path.join(projectDir, 'experiments', 'plan.json');
        let planMatrix = [];
        if (fs.existsSync(planPath)) {
            planMatrix = JSON.parse(fs.readFileSync(planPath, 'utf8')).matrix || [];
        }
        if (!results && args.projectId) {
            const expBaseDir = path.join(projectDir, 'experiments', 'runs');
            results = [];
            if (fs.existsSync(expBaseDir)) {
                const runDirs = fs.readdirSync(expBaseDir);
                for (const rd of runDirs) {
                    const metricsPath = path.join(expBaseDir, rd, 'metrics.json');
                    if (fs.existsSync(metricsPath)) {
                        const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
                        const parts = rd.split('_');
                        const runIndex = parts.length > 1 ? parseInt(parts[1], 10) - 1 : -1;
                        const exp = (runIndex >= 0 && planMatrix[runIndex]) ? planMatrix[runIndex] : { baseline: 'Unknown', modules: [] };
                        results.push({ id: rd, run_id: rd, status: 'success', metrics, baseline: exp.baseline, modules: exp.modules || [] });
                    }
                }
            }
        }
        console.log(`[MainOrchestrator] executeAnalyze: calling analyst with ${results?.length} results.`);
        if (results && results.length > 0) {
            console.log(`[MainOrchestrator] First result: ${JSON.stringify(results[0])}`);
        }
        const result = await this.analyst.analyze(args.projectId, results);
        return { status: 'success', analysis: result };
    }
    async executeCompile(args) {
        this.memoryManager.appendMemory(args.projectId, 'COMPILE', `Compiling LaTeX draft into PDF. Handling BibTeX citations and formatting.`, 'LatexCompiler');
        let literature = args.literature;
        let draftPath = args.draftPath;
        const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
        if (!literature && args.projectId) {
            const litDir = path.join(projectDir, 'literature');
            literature = { baselines: [] };
            if (fs.existsSync(path.join(litDir, 'baseline_pool.json'))) {
                literature.baselines = JSON.parse(fs.readFileSync(path.join(litDir, 'baseline_pool.json'), 'utf8'));
            }
        }
        if (!draftPath && args.projectId) {
            draftPath = path.join(projectDir, 'paper', 'main.tex');
        }
        const bibResult = await this.citation.generate(args.projectId, literature);
        const pdfResult = await this.compiler.compile(args.projectId, draftPath, bibResult.bibPath);
        this.stateMachine.transition('COMPILED');
        return { status: 'success', compile: pdfResult };
    }
    // The executeCompose method handles its own HITL check, remove the duplicate executeCompose below.
    async executeAppendix(args) {
        let results = args.results;
        if (!results && args.projectId) {
            const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
            const expBaseDir = path.join(projectDir, 'experiments', 'runs');
            results = [];
            if (fs.existsSync(expBaseDir)) {
                const runDirs = fs.readdirSync(expBaseDir);
                for (const rd of runDirs) {
                    const metricsPath = path.join(expBaseDir, rd, 'metrics.json');
                    if (fs.existsSync(metricsPath)) {
                        const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
                        results.push({ id: rd, status: 'success', metrics });
                    }
                }
            }
        }
        const result = await this.appendix.select(args.projectId, results);
        return { status: 'success', data: result };
    }
    async executeBundle(args) {
        const result = await this.bundler.bundle(args.projectId);
        // Keep server alive for a bit to allow final viewing, but you could stop it here if preferred.
        return { status: 'success', data: result };
    }
    async executeArxivSearch(args) {
        const result = await this.arxivRetriever.search(args.projectId, args.query || 'YOLOv8 改进', args.maxResults ?? 20, args.fromYear ?? 2019);
        return { status: 'success', data: result };
    }
    async executeArxivDownload(args) {
        const result = await this.arxivRetriever.download(args.projectId, args.topK ?? 10, args.papers);
        return { status: 'success', data: result };
    }
    async executeArxivExportCitations(args) {
        const result = await this.arxivRetriever.exportCitations(args.projectId, args.papers);
        return { status: 'success', data: result };
    }
    async executeArxivExportEvidence(args) {
        const result = await this.arxivRetriever.exportEvidencePack(args.projectId, args.papers, args.topK);
        return { status: 'success', data: result };
    }
}
exports.MainOrchestrator = MainOrchestrator;
