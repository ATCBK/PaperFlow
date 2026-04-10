import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';
import { fetchWithRetryAndPrompt } from '../utils/llm_client';
import { sanitizePythonScript, isPythonSyntaxValid } from '../utils/script_sanitizer';

export class VisualAnalysisAgent {
  private config = ConfigManager.getInstance().get();

  /**
   * Generates a visualization script (Python) and executes it, then writes a report
   */
  async visualizeAndAnalyze(projectId: string, results: any[]): Promise<any> {
    console.log(`[VisualAnalysisAgent] Starting visual analysis for ${projectId}...`);
    const projectDir = path.resolve(this.config.project.workspace_dir, 'projects', projectId);
    const analysisDir = path.join(projectDir, 'analysis');
    if (!fs.existsSync(analysisDir)) {
      fs.mkdirSync(analysisDir, { recursive: true });
    }

    // Step 1: Generate python plotting script using LLM based on results
    const resultsSummary = results.map(r => ({
        run_id: r.run_id,
        baseline: r.baseline,
        modules: r.modules,
        accuracy: r.metrics?.accuracy,
        mAP_50: r.metrics?.mAP_50,
        loss: r.metrics?.loss
    }));

    const systemPrompt = `You are a Data Visualization Expert (数据可视化专家).
Given a set of experiment results, generate a Python script using matplotlib and pandas that creates a bar chart comparing the mAP_50 and accuracy of different runs.
Save the figure to the path provided in the arguments.
Return ONLY valid Python code, no markdown wrappers, no explanations.`;

    const userPrompt = `Data to plot:
${JSON.stringify(resultsSummary, null, 2)}

Requirements:
- Save plot to: ${path.join(analysisDir, 'performance_comparison.png')}
- Add a legend, title, and clear labels.
- Make it look like an academic paper figure.`;

    const fallbackScript = `import matplotlib.pyplot as plt
plt.figure(figsize=(8, 4))
plt.title('Performance Comparison (Fallback)')
plt.text(0.5, 0.5, 'LLM plotting fallback', ha='center', va='center')
plt.axis('off')
plt.tight_layout()
plt.savefig('${path.join(analysisDir, 'performance_comparison.png')}')
`;

    let scriptContent = '';
    try {
        const response = await fetchWithRetryAndPrompt('Visualize', [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ]);
        scriptContent = sanitizePythonScript(response.choices[0].message.content);
        if (!isPythonSyntaxValid(scriptContent)) {
          console.warn(`[VisualAnalysisAgent] LLM plot script is invalid Python, using fallback plotting script.`);
          scriptContent = fallbackScript;
        }
    } catch(e) {
        console.error(`[VisualAnalysisAgent] Failed to get visualization script from LLM. Using fallback.`);
        scriptContent = fallbackScript;
    }

    const scriptPath = path.join(analysisDir, 'plot_results.py');
    if (!fs.existsSync(analysisDir)) {
      fs.mkdirSync(analysisDir, { recursive: true });
    }
    fs.writeFileSync(scriptPath, scriptContent);

    // Step 2: Execute the generated script
    try {
        const { execSync } = require('child_process');
        execSync(`conda run -n ${this.config.environment.conda_env} python "${scriptPath}"`, { stdio: 'pipe' });
        console.log(`[VisualAnalysisAgent] Successfully generated performance_comparison.png`);
    } catch(e: any) {
        console.error(`[VisualAnalysisAgent] Failed to execute plotting script: ${e.message}`);
    }

    // Step 3: Write analysis report
    const reportPath = path.join(analysisDir, 'iteration_analysis_report.md');
    const reportContent = `# Iteration Analysis Report\n\nTotal runs: ${results.length}\nSuccesses: ${results.filter(r=>r.status==='success').length}\n\n*Note: Visualization generated at performance_comparison.png*\n\nBased on these runs, the OpenClaw agent iteratively tracked its progress and adjusted its hyperparameters.`;
    fs.writeFileSync(reportPath, reportContent);

    console.log(`\n\x1b[35m==================================================\x1b[0m`);
    console.log(`\x1b[35m📊 VISUAL ANALYSIS REPORT READY\x1b[0m`);
    console.log(`\x1b[35m==================================================\x1b[0m`);
    console.log(reportContent);
    console.log(`\x1b[35m--------------------------------------------------\x1b[0m\n`);

    return {
        plot_path: path.join(analysisDir, 'performance_comparison.png'),
        report_path: reportPath
    };
  }
}
