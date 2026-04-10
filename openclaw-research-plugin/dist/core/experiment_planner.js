"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExperimentPlanner = void 0;
class ExperimentPlanner {
    async plan(methods, baselines) {
        console.log('[ExperimentPlanner] Planning experiment matrix');
        // Generate an experiment plan
        const matrix = [];
        for (const base of baselines) {
            // 1. Baseline Run
            matrix.push({
                id: `EXP-20260401-${base.name}-none-s1`,
                baseline: base.name,
                modules: [],
                seed: 1
            });
            // 2. Add Modules (Ablation)
            for (const mod of methods) {
                matrix.push({
                    id: `EXP-20260401-${base.name}-${mod.name}-s1`,
                    baseline: base.name,
                    modules: [mod.name],
                    seed: 1
                });
            }
            // 3. Combine Modules
            if (methods.length > 1) {
                matrix.push({
                    id: `EXP-20260401-${base.name}-${methods.map(m => m.name).join('_')}-s1`,
                    baseline: base.name,
                    modules: methods.map(m => m.name),
                    seed: 1
                });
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
        return {
            matrix,
            planYaml: experimentPlanYaml,
            estimated_gpu_hours: matrix.length * 2.5
        };
    }
}
exports.ExperimentPlanner = ExperimentPlanner;
