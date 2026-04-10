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
exports.ExperimentPlanner = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
class ExperimentPlanner {
    config = config_manager_1.ConfigManager.getInstance().get();
    async plan(projectId, methods, baselines) {
        console.log('[ExperimentPlanner] Planning experiment matrix for project', projectId);
        // Generate an experiment plan targeting the real train.py
        const matrix = [];
        const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
        for (const base of baselines) {
            const baseName = base.name || 'unknown';
            // 1. Baseline Run
            matrix.push({
                id: `EXP-${dateStr}-${baseName.replace(/ /g, '_')}-none-s1`,
                baseline: baseName,
                modules: [],
                seed: 1
            });
            // 2. Add Modules (Ablation)
            for (const mod of methods) {
                const modName = mod.name || 'unknown';
                matrix.push({
                    id: `EXP-${dateStr}-${baseName.replace(/ /g, '_')}-${modName.replace(/ /g, '_')}-s1`,
                    baseline: baseName,
                    modules: [modName],
                    seed: 1
                });
            }
            // 3. Pairwise Combinations
            for (let i = 0; i < methods.length; i++) {
                for (let j = i + 1; j < methods.length; j++) {
                    const mod1 = methods[i].name || 'unknown';
                    const mod2 = methods[j].name || 'unknown';
                    matrix.push({
                        id: `EXP-${dateStr}-${baseName.replace(/ /g, '_')}-${mod1.replace(/ /g, '_')}_${mod2.replace(/ /g, '_')}-s1`,
                        baseline: baseName,
                        modules: [mod1, mod2],
                        seed: 1
                    });
                }
            }
            // 4. Combine All Modules
            if (methods.length > 2) {
                const combinedMods = methods.map(m => m.name || 'unknown');
                matrix.push({
                    id: `EXP-${dateStr}-${baseName.replace(/ /g, '_')}-${combinedMods.join('_').replace(/ /g, '_')}-s1`,
                    baseline: baseName,
                    modules: combinedMods,
                    seed: 1
                });
            }
        }
        // 5. Add Seed Variants to reach at least 10 runs
        const initialLength = matrix.length;
        if (initialLength > 0) {
            let seed = 2;
            while (matrix.length < 10) {
                for (let i = 0; i < initialLength; i++) {
                    if (matrix.length >= 10)
                        break;
                    const exp = matrix[i];
                    matrix.push({
                        ...exp,
                        id: exp.id.replace(/-s1$/, `-s${seed}`),
                        seed: seed
                    });
                }
                seed++;
            }
        }
        const experimentPlanYaml = `
version: 1.0
total_experiments: ${matrix.length}
experiments:
${matrix.map(e => `  - id: ${e.id}
    baseline: ${e.baseline}
    modules: [${e.modules.join(', ')}]
    seed: ${e.seed}`).join('\n')}
    `;
        const result = {
            projectId,
            matrix,
            planYaml: experimentPlanYaml,
            estimated_gpu_hours: matrix.length * 2.5
        };
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const expDir = path.join(projectDir, 'experiments');
        if (!fs.existsSync(expDir))
            fs.mkdirSync(expDir, { recursive: true });
        fs.writeFileSync(path.join(expDir, 'plan.json'), JSON.stringify(result, null, 2));
        return result;
    }
}
exports.ExperimentPlanner = ExperimentPlanner;
