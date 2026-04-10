"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResearchPlugin = void 0;
const main_orchestrator_1 = require("../orchestrator/main_orchestrator");
class ResearchPlugin {
    name = 'openclaw-research-plugin';
    version = '0.1.0';
    orchestrator;
    constructor() {
        this.orchestrator = new main_orchestrator_1.MainOrchestrator();
    }
    async install(ctx) {
        console.log(`[ResearchPlugin] Installing on agent: ${ctx.agentId}`);
        // Register tools exposed to the agent
        ctx.registerTool('init_research_project', this.initProject.bind(this));
        ctx.registerTool('ingest_dataset', this.ingestDataset.bind(this));
        ctx.registerTool('scan_literature', this.scanLiterature.bind(this));
        ctx.registerTool('plan_experiments', this.planExperiments.bind(this));
        ctx.registerTool('run_experiment_batch', this.runExperiments.bind(this));
        ctx.registerTool('write_paper_draft', this.writePaper.bind(this));
        console.log(`[ResearchPlugin] Installation complete.`);
    }
    async uninstall(ctx) {
        console.log(`[ResearchPlugin] Uninstalling from agent: ${ctx.agentId}`);
        // Cleanup routines
    }
    async initProject(args) {
        return await this.orchestrator.dispatch('INIT', args);
    }
    async ingestDataset(args) {
        return await this.orchestrator.dispatch('INGEST_DATA', args);
    }
    async scanLiterature(args) {
        return await this.orchestrator.dispatch('LITERATURE', args);
    }
    async planExperiments(args) {
        return await this.orchestrator.dispatch('PLANNING', args);
    }
    async runExperiments(args) {
        return await this.orchestrator.dispatch('EXECUTION', args);
    }
    async writePaper(args) {
        return await this.orchestrator.dispatch('WRITING', args);
    }
}
exports.ResearchPlugin = ResearchPlugin;
// Export default for OpenClaw to load
exports.default = new ResearchPlugin();
