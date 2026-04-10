"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainOrchestrator = void 0;
const state_machine_1 = require("./state_machine");
const project_initializer_1 = require("../core/project_initializer");
const literature_scout_1 = require("../core/literature_scout");
const experiment_planner_1 = require("../core/experiment_planner");
const experiment_runner_1 = require("../core/experiment_runner");
const writing_orchestrator_1 = require("../core/writing_orchestrator");
const dataset_manager_1 = require("../core/dataset_manager");
class MainOrchestrator {
    stateMachine;
    // Components
    initializer;
    datasetManager;
    literatureScout;
    experimentPlanner;
    experimentRunner;
    writer;
    constructor() {
        this.stateMachine = new state_machine_1.StateMachine();
        this.initializer = new project_initializer_1.ProjectInitializer();
        this.datasetManager = new dataset_manager_1.DatasetManager();
        this.literatureScout = new literature_scout_1.LiteratureScout();
        this.experimentPlanner = new experiment_planner_1.ExperimentPlanner();
        this.experimentRunner = new experiment_runner_1.ExperimentRunner();
        this.writer = new writing_orchestrator_1.WritingOrchestrator();
    }
    /**
     * Main dispatch method mapping tool calls to stage executors
     */
    async dispatch(stage, args) {
        console.log(`[MainOrchestrator] Dispatching stage: ${stage} with args:`, args);
        switch (stage) {
            case 'INIT':
                return await this.executeInit(args);
            case 'INGEST_DATA':
                return await this.executeIngestData(args);
            case 'LITERATURE':
                return await this.executeLiterature(args);
            case 'PLANNING':
                return await this.executePlanning(args);
            case 'EXECUTION':
                return await this.executeRuns(args);
            case 'WRITING':
                return await this.executeWriting(args);
            default:
                throw new Error(`Unknown stage: ${stage}`);
        }
    }
    async executeInit(args) {
        if (!this.stateMachine.canProceedTo('INIT'))
            throw new Error('Invalid state transition');
        const result = await this.initializer.init(args.projectId, args.topic);
        return { status: 'success', data: result, next_action: 'ingest_dataset' };
    }
    async executeIngestData(args) {
        const result = await this.datasetManager.ingest(args.projectId, args.sourcePath, args.datasetName);
        this.stateMachine.transition('DATA_READY');
        return { status: 'success', data: result, next_action: 'scan_literature' };
    }
    async executeLiterature(args) {
        this.stateMachine.transition('LITERATURE_READY');
        const result = await this.literatureScout.scan(args.projectId, args.topic);
        this.stateMachine.transition('WAIT_USER_LITERATURE_DECISION');
        return { status: 'success', data: result };
    }
    async executePlanning(args) {
        const result = await this.experimentPlanner.plan(args.methods, args.baselines);
        this.stateMachine.transition('WAIT_USER_EXPERIMENT_DECISION');
        return { status: 'success', plan: result };
    }
    async executeRuns(args) {
        this.stateMachine.transition('RUNNING_EXPERIMENTS');
        const result = await this.experimentRunner.runBatch(args.plan);
        this.stateMachine.transition('RESULTS_READY');
        return { status: 'success', results: result };
    }
    async executeWriting(args) {
        this.stateMachine.transition('PAPER_DRAFT_READY');
        const result = await this.writer.draft(args.results, args.literature);
        this.stateMachine.transition('WAIT_USER_WRITING_DECISION');
        return { status: 'success', draft: result };
    }
}
exports.MainOrchestrator = MainOrchestrator;
