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
exports.ExperimentRunner = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const config_manager_1 = require("../config/config_manager");
class ExperimentRunner {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Executes experiments by calling a real Python training script in a child process
     */
    async runBatch(plan) {
        console.log(`[ExperimentRunner] Running batch of ${plan.matrix.length} experiments`);
        const projectId = plan.projectId;
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const trainScript = path.join(projectDir, 'src', 'train.py');
        if (!fs.existsSync(trainScript)) {
            throw new Error(`[ExperimentRunner] Cannot find training script at ${trainScript}`);
        }
        const results = [];
        const failedRuns = [];
        const expBaseDir = path.join(projectDir, 'experiments', 'runs');
        for (let i = 0; i < plan.matrix.length; i++) {
            const exp = plan.matrix[i];
            const safeExpId = exp.id.replace(/[\/\\]/g, '-').replace(/\s+/g, '_');
            const runId = `run_${String(i + 1).padStart(3, '0')}_${safeExpId.substring(0, 30)}`;
            console.log(`[ExperimentRunner] Executing ${runId} (${i + 1}/${plan.matrix.length})...`);
            const runDir = path.join(expBaseDir, runId);
            if (!fs.existsSync(runDir))
                fs.mkdirSync(runDir, { recursive: true });
            const metricsPath = path.join(runDir, 'metrics.json');
            const logPath = path.join(runDir, 'train.log');
            // Isolate this iteration's train script by copying it into the run directory
            const runTrainScript = path.join(runDir, 'train.py');
            fs.copyFileSync(trainScript, runTrainScript);
            // Save the configuration for this specific run
            const runConfigPath = path.join(runDir, 'run_config.json');
            fs.writeFileSync(runConfigPath, JSON.stringify(exp, null, 2));
            const configYamlPath = path.join(runDir, 'config.yaml');
            fs.writeFileSync(configYamlPath, `baseline: "${exp.baseline}"\nmodules: [${exp.modules.map((m) => `"${m}"`).join(', ')}]\nseed: ${exp.seed}\nid: "${exp.id}"\n`);
            // Construct the real shell command using the isolated script
            const condaEnv = this.config.environment.conda_env;
            const modulesArg = exp.modules.length > 0 ? `--modules "${exp.modules.join(',')}"` : '';
            const command = `conda run -n ${condaEnv} --no-capture-output python "${runTrainScript}" --baseline "${exp.baseline}" ${modulesArg} --output "${metricsPath}"`;
            let startTime = new Date();
            try {
                // Real execution
                console.log(`   $ ${command}`);
                startTime = new Date();
                const output = (0, child_process_1.execSync)(command, { encoding: 'utf8', stdio: 'pipe' });
                const endTime = new Date();
                const durationSeconds = (endTime.getTime() - startTime.getTime()) / 1000;
                fs.writeFileSync(logPath, output);
                if (fs.existsSync(metricsPath)) {
                    const metricsStr = fs.readFileSync(metricsPath, 'utf8');
                    const metrics = JSON.parse(metricsStr);
                    results.push({
                        id: exp.id,
                        run_id: runId,
                        baseline: exp.baseline,
                        modules: exp.modules,
                        hyperparameters: exp.hyperparameters || {},
                        seed: exp.seed || 42,
                        status: 'success',
                        metrics,
                        artifacts: { log: logPath, eval: metricsPath },
                        timing: {
                            start: startTime.toISOString(),
                            end: endTime.toISOString(),
                            duration_seconds: durationSeconds
                        }
                    });
                }
                else {
                    throw new Error('No metrics.json produced');
                }
            }
            catch (err) {
                const endTime = new Date();
                const durationSeconds = (endTime.getTime() - startTime.getTime()) / 1000;
                const errorMsg = err.stdout || err.stderr || err.message;
                fs.writeFileSync(logPath, `ERROR:\n${errorMsg}`);
                console.error(`[ExperimentRunner] ${runId} failed: ${err.message}`);
                const failedRecord = {
                    id: exp.id,
                    run_id: runId,
                    baseline: exp.baseline,
                    modules: exp.modules,
                    hyperparameters: exp.hyperparameters || {},
                    seed: exp.seed || 42,
                    status: 'failed',
                    error: err.message,
                    details: errorMsg ? String(errorMsg).substring(0, 500) : '',
                    timing: {
                        start: startTime.toISOString(),
                        end: endTime.toISOString(),
                        duration_seconds: durationSeconds
                    }
                };
                results.push(failedRecord);
                failedRuns.push(failedRecord);
            }
        }
        // Save failed runs log
        if (failedRuns.length > 0) {
            const failedRunsPath = path.join(projectDir, 'experiments', 'failed_runs.json');
            fs.writeFileSync(failedRunsPath, JSON.stringify(failedRuns, null, 2));
            console.log(`[ExperimentRunner] Logged ${failedRuns.length} failed runs to ${failedRunsPath}`);
        }
        return {
            total: results.length,
            successes: results.filter(r => r.status === 'success').length,
            failures: results.filter(r => r.status === 'failed').length,
            results
        };
    }
}
exports.ExperimentRunner = ExperimentRunner;
