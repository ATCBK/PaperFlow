"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const main_orchestrator_1 = require("../src/orchestrator/main_orchestrator");
async function runTest() {
    console.log("--- Starting Orchestrator Full Flow Test ---");
    const orchestrator = new main_orchestrator_1.MainOrchestrator();
    // 1. Init
    const initRes = await orchestrator.dispatch('INIT', { projectId: 'test-proj-001', topic: 'image_classification' });
    console.log("INIT:", initRes);
    // 2. Ingest Data
    const ingestRes = await orchestrator.dispatch('INGEST_DATA', { projectId: 'test-proj-001', sourcePath: '/tmp/mock_data', datasetName: 'CIFAR-10-Mock' });
    console.log("INGEST_DATA:", ingestRes);
    // 3. Literature
    const litRes = await orchestrator.dispatch('LITERATURE', { projectId: 'test-proj-001', topic: 'image_classification' });
    console.log("LITERATURE:", litRes.data.landscapePath);
    // 4. Planning
    const planRes = await orchestrator.dispatch('PLANNING', { projectId: 'test-proj-001', baselines: litRes.data.baselines, methods: litRes.data.modules });
    console.log("PLANNING:", planRes.plan.matrix.length, "experiments planned.");
    // 5. Execution
    const execRes = await orchestrator.dispatch('EXECUTION', { plan: planRes.plan });
    console.log("EXECUTION:", execRes.results.successes, "successes out of", execRes.results.total);
    // 6. Analysis
    const analysisRes = await orchestrator.dispatch('ANALYZE', { projectId: 'test-proj-001', results: execRes.results });
    console.log("ANALYSIS:", analysisRes.analysis.leaderboard, analysisRes.analysis.chart ? "with chart" : "no chart");
    // 7. Writing
    const writeRes = await orchestrator.dispatch('WRITING', { projectId: 'test-proj-001', results: execRes.results, literature: litRes.data });
    console.log("WRITING:", writeRes.draft.draft_path);
    // 8. Compile
    const compileRes = await orchestrator.dispatch('COMPILE', { projectId: 'test-proj-001', draftPath: writeRes.draft.draft_path, literature: litRes.data });
    console.log("COMPILE:", compileRes.compile.pdfPath || compileRes.compile.error);
    console.log("--- Test Complete ---");
}
runTest().catch(console.error);
