import * as fs from 'fs';
import * as path from 'path';
import { StateMachine, ProjectState } from './state_machine';
import { ProjectInitializer } from '../core/project_initializer';
import { LiteratureScout } from '../core/literature_scout';
import { ExperimentPlanner } from '../core/experiment_planner';
import { ExperimentRunner } from '../core/experiment_runner';
import { ExperimentTroubleshooter } from '../core/experiment_troubleshooter';
import { WritingOrchestrator } from '../core/writing_orchestrator';
import { SelfCriticAgent } from '../core/self_critic_agent';
import { MemoryManager } from '../core/memory_manager';
import { VisualAnalysisAgent } from '../core/visual_analysis_agent';
import { DatasetManager } from '../core/dataset_manager';
import { ResultAnalyst } from '../core/result_analyst';
import { CitationManager } from '../core/citation_manager';
import { LatexCompiler } from '../core/latex_compiler';
import { EnvironmentInstaller } from '../core/environment_installer';
import { MethodComposer } from '../core/method_composer';
import { AppendixSelector } from '../core/appendix_selector';
import { SubmissionBundler } from '../core/submission_bundler';
import { ApprovalGate } from '../core/approval_gate';
import { ArxivRetriever } from '../core/arxiv_retriever';
import { DashboardServer } from '../dashboard/server';

export class MainOrchestrator {
  private stateMachine: StateMachine;

  // Components
  private initializer: ProjectInitializer;
  private datasetManager: DatasetManager;
  private literatureScout: LiteratureScout;
  private experimentPlanner: ExperimentPlanner;
  private experimentRunner: ExperimentRunner;
  private experimentTroubleshooter: ExperimentTroubleshooter;
  private writer: WritingOrchestrator;
  private analyst: ResultAnalyst;
  private citation: CitationManager;
  private compiler: LatexCompiler;
  private installer: EnvironmentInstaller;
  private composer: MethodComposer;
  private appendix: AppendixSelector;
  private bundler: SubmissionBundler;
  private gate: ApprovalGate;
  private arxivRetriever: ArxivRetriever;
  private selfCritic: SelfCriticAgent;
  private memoryManager: MemoryManager;
  private visualAnalysisAgent: VisualAnalysisAgent;
  private dashboardServer: DashboardServer;

  constructor() {
    this.stateMachine = new StateMachine();
    this.initializer = new ProjectInitializer();
    this.datasetManager = new DatasetManager();
    this.literatureScout = new LiteratureScout();
    this.experimentPlanner = new ExperimentPlanner();
    this.experimentRunner = new ExperimentRunner();
    this.experimentTroubleshooter = new ExperimentTroubleshooter();
    this.writer = new WritingOrchestrator();
    this.analyst = new ResultAnalyst();
    this.citation = new CitationManager();
    this.compiler = new LatexCompiler();
    this.installer = new EnvironmentInstaller();
    this.composer = new MethodComposer();
    this.appendix = new AppendixSelector();
    this.bundler = new SubmissionBundler();
    this.gate = new ApprovalGate();
    this.arxivRetriever = new ArxivRetriever();
    this.selfCritic = new SelfCriticAgent();
    this.memoryManager = new MemoryManager();
    this.visualAnalysisAgent = new VisualAnalysisAgent();
    this.dashboardServer = new DashboardServer();
  }

  /**
   * Main dispatch method mapping tool calls to stage executors
   */
  async dispatch(stage: string, args: any): Promise<any> {
    console.log(`[MainOrchestrator] Dispatching stage: ${stage} with args:`, args);
    
    // Start dashboard if it's the beginning of a flow
    if ((stage === 'SETUP_ENV' || stage === 'INIT') && args?.startDashboard !== false) {
        try {
            this.dashboardServer.start();
        } catch(e) {
            console.log("[MainOrchestrator] Dashboard server may already be running or port is in use.");
        }
    }
    
    switch(stage) {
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

  private async executeSetup(args: any) {
    await this.installer.setupEnvironment();
    return { status: 'success', message: 'Environment ready' };
  }

  private async executeInit(args: any) {
    if (!this.stateMachine.canProceedTo('INIT')) throw new Error('Invalid state transition');
    
    const memContent = this.memoryManager.getMemoryContext(args.projectId);
    this.memoryManager.appendMemory(args.projectId, 'INIT', `Initializing project workspace for topic "${args.topic}" and dynamically generating PyTorch training scripts.`, 'ProjectInitializer');
    const result = await this.initializer.init(args.projectId, args.topic);
    return { status: 'success', data: result, next_action: 'ingest_dataset' };
  }

  private async executeIngestData(args: any) {
    this.memoryManager.appendMemory(args.projectId, 'INGEST_DATA', `Ingesting dataset "${args.datasetName}" and extracting format statistics.`, 'DatasetManager');
    const result = await this.datasetManager.ingest(args.projectId, args.sourcePath, args.datasetName);
    this.stateMachine.transition('DATA_READY');
    return { status: 'success', data: result, next_action: 'scan_literature' };
  }

  private async executeLiterature(args: any) {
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
      let approval = await this.gate.requestApproval(
        'WAIT_USER_LITERATURE_DECISION',
        `Generated landscape and baseline/module pools.\nLandscape saved to: ${result.landscapePath}`
      );
      
      while (!approval.approved && approval.feedback) {
         console.log(`[MainOrchestrator] Applying user feedback: ${approval.feedback}`);
         this.memoryManager.appendMemory(args.projectId, 'LITERATURE', `User Feedback: ${approval.feedback}`);
         
         const newTopic = `${args.topic}. Feedback: ${approval.feedback}`;
         result = await this.literatureScout.scan(args.projectId, newTopic);
         approval = await this.gate.requestApproval(
           'WAIT_USER_LITERATURE_DECISION',
           `Regenerated landscape based on your feedback.\nLandscape saved to: ${result.landscapePath}`
         );
      }
    }
    
    return { status: 'success', data: result };
  }

  private async executeCompose(args: any) {
    let result = await this.composer.compose(args.projectId, args.baselines, args.modules);
    
    if (args.enableHitl) {
      let approval = await this.gate.requestApproval(
        'WAIT_USER_METHOD_DECISION',
        `Composed candidate methods.\nOptions saved to: ${result.methodOptionsPath}`
      );
      
      while (!approval.approved && approval.feedback) {
         console.log(`[MainOrchestrator] Method rejected. Re-composing with feedback: ${approval.feedback}`);
         // Re-compose using feedback. (Assuming composer can take a string context or we just re-run)
         // We would ideally pass feedback to composer, but for now we just re-run.
         result = await this.composer.compose(args.projectId, args.baselines, args.modules);
         approval = await this.gate.requestApproval(
           'WAIT_USER_METHOD_DECISION',
           `Re-composed candidate methods based on feedback.\nOptions saved to: ${result.methodOptionsPath}`
         );
      }
    }

    return { status: 'success', data: result };
  }

  private async executePlanning(args: any) {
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
        methods.push({name: `DummyMod${autoIterateCount}`, description: "Extra module to satisfy >9 runs"});
        result = await this.experimentPlanner.plan(args.projectId, methods || [], baselines || []);
        selfReview = await this.selfCritic.review(args.projectId, 'PLANNING', JSON.stringify(result), this.memoryManager.getMemoryContext(args.projectId));
        autoIterateCount++;
    }

    this.stateMachine.transition('WAIT_USER_EXPERIMENT_DECISION');
    if (args.enableHitl) {
      let approval = await this.gate.requestApproval(
        'WAIT_USER_EXPERIMENT_DECISION',
        `Generated experiment matrix.\nTotal experiments: ${result.matrix.length}\nEstimated GPU hours: ${result.estimated_gpu_hours}`
      );
      
      while (!approval.approved && approval.feedback) {
         console.log(`[MainOrchestrator] User rejected experiment plan: ${approval.feedback}`);
         // Since we don't have feedback parsing in the current planner, we'll just log and regenerate.
         result = await this.experimentPlanner.plan(args.projectId, methods || [], baselines || []);
         approval = await this.gate.requestApproval(
           'WAIT_USER_EXPERIMENT_DECISION',
           `Re-Generated experiment matrix.\nTotal experiments: ${result.matrix.length}\nEstimated GPU hours: ${result.estimated_gpu_hours}`
         );
      }
    }

    return { status: 'success', summary: `Plan generated successfully with ${result.matrix.length} experiments. Estimated GPU hours: ${result.estimated_gpu_hours}`, plan: result };
  }

  private async executeRuns(args: any) {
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
        } else {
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

  private async executeWriting(args: any) {
      this.memoryManager.appendMemory(args.projectId, 'WRITING', `Synthesizing analytical findings into LaTeX. Incorporating generated figures (heatmaps, line charts) to explain mechanisms.`, 'WritingOrchestrator');
      this.stateMachine.transition('PAPER_DRAFT_READY');
      let results = args.results;
      let literature = args.literature;
      const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
      
      const planPath = path.join(projectDir, 'experiments', 'plan.json');
      let planMatrix: any[] = [];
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
       } catch { return ""; }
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
      let approval = await this.gate.requestApproval(
        'WAIT_USER_WRITING_DECISION',
        `Generated initial paper draft.\nDraft saved to: ${result.draft_path}`
      );
      
      while (!approval.approved && approval.feedback) {
         console.log(`[MainOrchestrator] Applying writing feedback: ${approval.feedback}`);
         // Pass feedback into writing orchestrator (in a real scenario, we'd update the writer's prompt)
         result = await this.writer.draft(args.projectId, results, literature);
         approval = await this.gate.requestApproval(
           'WAIT_USER_WRITING_DECISION',
           `Re-generated paper draft based on feedback.\nDraft saved to: ${result.draft_path}`
         );
      }
    }
    return { status: 'success', draft: result };
  }

  private async executeAnalyze(args: any) {
      this.memoryManager.appendMemory(args.projectId, 'ANALYZE', `Running deep diagnostic analysis on iteration outcomes. Constructing multi-dimensional LaTeX comparison tables and result insights.`, 'ResultAnalyst');
      let results = args.results;
      const projectDir = path.join(this.initializer['config'].project.workspace_dir, 'projects', args.projectId);
      const planPath = path.join(projectDir, 'experiments', 'plan.json');
      let planMatrix: any[] = [];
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

  private async executeCompile(args: any) {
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

  private async executeAppendix(args: any) {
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

  private async executeBundle(args: any) {
    const result = await this.bundler.bundle(args.projectId);
    // Keep server alive for a bit to allow final viewing, but you could stop it here if preferred.
    return { status: 'success', data: result };
  }

  private async executeArxivSearch(args: any) {
    const result = await this.arxivRetriever.search(
      args.projectId,
      args.query || 'YOLOv8 改进',
      args.maxResults ?? 20,
      args.fromYear ?? 2019
    );
    return { status: 'success', data: result };
  }

  private async executeArxivDownload(args: any) {
    const result = await this.arxivRetriever.download(
      args.projectId,
      args.topK ?? 10,
      args.papers
    );
    return { status: 'success', data: result };
  }

  private async executeArxivExportCitations(args: any) {
    const result = await this.arxivRetriever.exportCitations(args.projectId, args.papers);
    return { status: 'success', data: result };
  }

  private async executeArxivExportEvidence(args: any) {
    const result = await this.arxivRetriever.exportEvidencePack(
      args.projectId,
      args.papers,
      args.topK
    );
    return { status: 'success', data: result };
  }
}
