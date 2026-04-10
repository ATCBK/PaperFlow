import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';

export class MethodComposer {
  private config = ConfigManager.getInstance().get();

  /**
   * Generates candidate methods by combining baselines with modules
   * and saves the output to the workspace.
   */
  async compose(projectId: string, baselines: any[], modules: any[]) {
    console.log(`[MethodComposer] Composing candidate methods for project ${projectId}...`);
    
    const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
    const methodsDir = path.join(projectDir, 'methods');
    if (!fs.existsSync(methodsDir)) fs.mkdirSync(methodsDir, { recursive: true });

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
      candidates.map(c => 
        `## ${c.method_id}\n` +
        `- **Baseline**: ${c.baseline_name}\n` +
        `- **Modules**: ${c.modules.length > 0 ? c.modules.join(', ') : 'None'}\n` +
        `- **Rationale**: ${c.rationale}\n` +
        `- **Compute Cost**: ${c.compute_cost}\n` +
        `- **Implementation Risk**: ${c.implementation_risk}\n`
      ).join('\n');
    fs.writeFileSync(methodOptionsPath, mdContent);

    console.log(`[MethodComposer] Composed ${candidates.length} methods.`);

    return {
      candidateMethodsPath,
      methodOptionsPath,
      candidates
    };
  }
}
