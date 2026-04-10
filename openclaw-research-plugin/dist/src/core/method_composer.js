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
exports.MethodComposer = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
class MethodComposer {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Generates candidate methods by combining baselines with modules
     * and saves the output to the workspace.
     */
    async compose(projectId, baselines, modules) {
        console.log(`[MethodComposer] Composing candidate methods for project ${projectId}...`);
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const methodsDir = path.join(projectDir, 'methods');
        if (!fs.existsSync(methodsDir))
            fs.mkdirSync(methodsDir, { recursive: true });
        const candidates = [];
        let methodCounter = 1;
        for (const base of baselines) {
            // Add pure baseline
            candidates.push({
                method_id: `METHOD-${base.name.replace(/ /g, '_')}-none`,
                baseline_name: base.name,
                modules: [],
                rationale: `Standard ${base.name} as a reference point.`,
                expected_gain: "Baseline performance",
                compute_cost: "Low",
                implementation_risk: "Low",
                priority: "High"
            });
            // Add baseline + single module combinations
            for (const mod of modules) {
                candidates.push({
                    method_id: `METHOD-${base.name.replace(/ /g, '_')}-${mod.name.replace(/ /g, '_')}`,
                    baseline_name: base.name,
                    modules: [mod.name],
                    rationale: `Integrates ${mod.name} (${mod.category}) to improve ${base.name}. ${mod.expected_effect}`,
                    expected_gain: "Moderate to High",
                    compute_cost: "Medium",
                    implementation_risk: "Medium",
                    priority: "High"
                });
            }
            // Add baseline + combined modules (limit to 2 for simplicity)
            if (modules.length > 1) {
                const combinedModules = [modules[0].name, modules[1].name];
                candidates.push({
                    method_id: `METHOD-${base.name.replace(/ /g, '_')}-${combinedModules.join('_').replace(/ /g, '_')}`,
                    baseline_name: base.name,
                    modules: combinedModules,
                    rationale: `Combined approach using ${combinedModules.join(' and ')} on ${base.name}. Expected to yield compound benefits.`,
                    expected_gain: "High",
                    compute_cost: "High",
                    implementation_risk: "High",
                    priority: "Medium"
                });
            }
        }
        const candidateMethodsPath = path.join(methodsDir, 'candidate_methods.json');
        fs.writeFileSync(candidateMethodsPath, JSON.stringify(candidates, null, 2));
        const methodOptionsPath = path.join(methodsDir, 'method_options.md');
        const mdContent = `# Candidate Methods for Project ${projectId}\n\n` +
            candidates.map(c => `## ${c.method_id}\n` +
                `- **Baseline**: ${c.baseline_name}\n` +
                `- **Modules**: ${c.modules.length > 0 ? c.modules.join(', ') : 'None'}\n` +
                `- **Rationale**: ${c.rationale}\n` +
                `- **Compute Cost**: ${c.compute_cost}\n` +
                `- **Implementation Risk**: ${c.implementation_risk}\n`).join('\n');
        fs.writeFileSync(methodOptionsPath, mdContent);
        console.log(`[MethodComposer] Composed ${candidates.length} methods.`);
        return {
            candidateMethodsPath,
            methodOptionsPath,
            candidates
        };
    }
}
exports.MethodComposer = MethodComposer;
