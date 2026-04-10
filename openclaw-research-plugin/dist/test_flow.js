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
const main_orchestrator_1 = require("./src/orchestrator/main_orchestrator");
const config_manager_1 = require("./src/config/config_manager");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
async function waitForVLLM() {
    const config = config_manager_1.ConfigManager.getInstance().get();
    const apiUrl = config.llm.api_url;
    if (apiUrl.includes('api.openai.com') || apiUrl.includes('compshare.cn')) {
        console.log('Using cloud API, skipping local vLLM wait...');
        return;
    }
    console.log('Waiting for vLLM to be ready at ' + apiUrl + ' ...');
    // Attempt to start vLLM locally if not already running
    try {
        console.log(`Starting local vLLM server with model ${config.llm.model_path}...`);
        const { exec } = require('child_process');
        // Start vLLM server in the background
        exec(`conda run -n ${config.environment.conda_env} python -m vllm.entrypoints.openai.api_server --model ${config.llm.model_path} --max-model-len 16384`, { detached: true, stdio: 'ignore' }).unref();
    }
    catch (e) {
        console.log('Failed to automatically start vLLM, assuming it is already running...');
    }
    while (true) {
        try {
            const res = await fetch(apiUrl.replace('/chat/completions', '/models'));
            if (res.ok) {
                console.log('vLLM is ready!');
                break;
            }
        }
        catch (e) {
            // ignore and retry
        }
        await new Promise(r => setTimeout(r, 5000));
    }
}
async function run() {
    await waitForVLLM();
    const orchestrator = new main_orchestrator_1.MainOrchestrator();
    const projectId = 'yolov8-example';
    // Use a topic from arguments, or default to YOLOv8 improvements
    const topicArgIndex = process.argv.indexOf('--topic');
    const topic = topicArgIndex !== -1 ? process.argv[topicArgIndex + 1] : 'Improve YOLOv8 framework for real-time object detection';
    const enableHitl = true; // 强制启用HITL模式，确保Critic审核每个阶段
    console.log('--- 0. SETUP ENVIRONMENT ---');
    await orchestrator.dispatch('SETUP_ENV', {});
    console.log('--- 1. INIT ---');
    await orchestrator.dispatch('INIT', { projectId, topic });
    console.log('--- 2. INGEST DATA ---');
    await orchestrator.dispatch('INGEST_DATA', { projectId, sourcePath: 'coco8', datasetName: 'coco8' });
    console.log('--- 3. SCAN LITERATURE ---');
    const litResult = await orchestrator.dispatch('LITERATURE', { projectId, topic, enableHitl });
    console.log('--- 3.5. COMPOSE METHODS ---');
    const composeResult = await orchestrator.dispatch('COMPOSE_METHODS', { projectId, baselines: litResult.data.baselines, modules: litResult.data.modules, enableHitl });
    console.log('--- 4. PLAN EXPERIMENTS ---');
    const planResult = await orchestrator.dispatch('PLANNING', { projectId, methods: litResult.data.modules, baselines: litResult.data.baselines, enableHitl });
    console.log('--- 5. RUN EXPERIMENTS ---');
    const expResult = await orchestrator.dispatch('EXECUTION', { projectId, plan: planResult.plan });
    console.log('--- 6. ANALYZE RESULTS ---');
    await orchestrator.dispatch('ANALYZE', { projectId, results: expResult.results });
    console.log('--- 7. WRITE PAPER ---');
    const writeResult = await orchestrator.dispatch('WRITING', { projectId, results: expResult.results, literature: litResult.data, enableHitl });
    console.log('--- 8. COMPILE PAPER ---');
    await orchestrator.dispatch('COMPILE', { projectId, draftPath: writeResult.draft.draft_path, literature: litResult.data });
    console.log('--- 9. APPENDIX SELECTOR ---');
    await orchestrator.dispatch('APPENDIX', { projectId, results: expResult.results });
    console.log('--- 10. SUBMISSION BUNDLER ---');
    await orchestrator.dispatch('BUNDLE', { projectId });
    console.log('--- 11. HARD REQUIREMENTS CHECK ---');
    await checkHardRequirements(projectId);
    console.log('--- DONE ---');
}
async function checkHardRequirements(projectId) {
    const fs = require('fs');
    const path = require('path');
    const config = config_manager_1.ConfigManager.getInstance().get();
    const projectDir = path.join(config.project.workspace_dir, 'projects', projectId);
    console.log('\n========================================');
    console.log('硬性要求检查');
    console.log('========================================\n');
    // 检查实验次数
    const expRunsDir = path.join(projectDir, 'experiments', 'runs');
    const expCount = fs.existsSync(expRunsDir) ? fs.readdirSync(expRunsDir).length : 0;
    const minRuns = config.experiment_policy.min_runs || 20;
    const expPassed = expCount >= minRuns;
    console.log(`✓ 实验次数: ${expCount} (要求: ≥${minRuns}) ${expPassed ? '✅ 通过' : '❌ 未通过'}`);
    // 检查可视化图表
    const analysisDir = path.join(projectDir, 'analysis');
    const visualizationFiles = fs.existsSync(analysisDir) ?
        fs.readdirSync(analysisDir).filter((f) => f.match(/\.(png|jpg|jpeg|svg)$/)) : [];
    const vizCount = visualizationFiles.length;
    const minViz = config.experiment_policy.min_visualizations || 10;
    const vizPassed = vizCount >= minViz;
    console.log(`✓ 可视化图表: ${vizCount} (要求: ≥${minViz}) ${vizPassed ? '✅ 通过' : '❌ 未通过'}`);
    // 检查表格文件
    const tableFiles = fs.existsSync(analysisDir) ?
        fs.readdirSync(analysisDir).filter((f) => f.match(/\.(csv|json|tex)$/)) : [];
    const tableCount = tableFiles.length;
    const minTables = config.experiment_policy.min_tables || 10;
    const tablePassed = tableCount >= minTables;
    console.log(`✓ 表格文件: ${tableCount} (要求: ≥${minTables}) ${tablePassed ? '✅ 通过' : '❌ 未通过'}`);
    // 检查论文引用
    const refFile = path.join(projectDir, 'paper', 'references.bib');
    let refCount = 0;
    if (fs.existsSync(refFile)) {
        const refContent = fs.readFileSync(refFile, 'utf-8');
        refCount = (refContent.match(/@/g) || []).length;
    }
    const minCitations = config.experiment_policy.min_citations || 20;
    const refPassed = refCount >= minCitations;
    console.log(`✓ 论文引用: ${refCount} (要求: ≥${minCitations}) ${refPassed ? '✅ 通过' : '❌ 未通过'}`);
    // 检查论文PDF
    const pdfFile = path.join(projectDir, 'paper', 'main.pdf');
    const pdfExists = fs.existsSync(pdfFile);
    const pdfSize = pdfExists ? (fs.statSync(pdfFile).size / 1024 / 1024).toFixed(2) + 'M' : 'N/A';
    console.log(`✓ 论文PDF: ${pdfSize} ${pdfExists ? '✅ 通过' : '❌ 未通过'}`);
    console.log('\n========================================');
    const allPassed = expPassed && vizPassed && tablePassed && refPassed && pdfExists;
    if (allPassed) {
        console.log('✅ 所有硬性要求已满足！');
        console.log('========================================\n');
    }
    else {
        console.log('❌ 部分硬性要求未满足，流程失败！');
        console.log('========================================\n');
        throw new Error('硬性要求检查失败，请重新运行流程');
    }
}
run().catch(console.error);
