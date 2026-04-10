import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';

export class ExperimentPlanner {
  private config = ConfigManager.getInstance().get();

  async plan(projectId: string, methods: any[], baselines: any[]) {
    console.log('[ExperimentPlanner] Planning experiment matrix for project', projectId);
    
    // Generate an experiment plan targeting the real train.py
    const matrix: any[] = [];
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
          if (matrix.length >= 10) break;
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
    if (!fs.existsSync(expDir)) fs.mkdirSync(expDir, { recursive: true });
    fs.writeFileSync(path.join(expDir, 'plan.json'), JSON.stringify(result, null, 2));

    return result;
  }
}
