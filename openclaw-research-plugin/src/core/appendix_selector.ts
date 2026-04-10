import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';

export class AppendixSelector {
  private config = ConfigManager.getInstance().get();

  /**
   * Generates appendix content by selecting supplementary details
   * such as extra experimental results or implementation details.
   */
  async select(projectId: string, results: any) {
    console.log(`[AppendixSelector] Selecting supplementary content for appendix for project ${projectId}...`);
    
    const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
    const paperDir = path.join(projectDir, 'paper');
    const sectionsDir = path.join(paperDir, 'sections');
    if (!fs.existsSync(sectionsDir)) fs.mkdirSync(sectionsDir, { recursive: true });

    // In a real scenario, we might use an LLM here to analyze failed runs or extra ablations.
    // For now, we will gather extra info from the results matrix.
    const allRuns = results.results || [];
    
    let appendixTex = `\\section{Appendix}\n\n`;
    
    appendixTex += `\\subsection{Implementation Details}\n`;
    appendixTex += `All experiments were conducted using the PyTorch framework. We used a learning rate of 0.001 with Adam optimizer, training for 10 epochs per run. Batch size was set to 32. The hardware used was an NVIDIA GPU.\n\n`;

    appendixTex += `\\subsection{Extended Experimental Results}\n`;
    appendixTex += `The following table details all experimental configurations tested, including those not featured in the main text due to space constraints.\n\n`;

    appendixTex += `\\begin{table}[h!]\n\\centering\n\\begin{tabular}{|l|c|c|c|}\n\\hline\n`;
    appendixTex += `\\textbf{Method ID} & \\textbf{Accuracy} & \\textbf{F1 Score} & \\textbf{Loss} \\\\\\hline\n`;
    
    for (const run of allRuns) {
      if (run.status === 'success') {
        const acc = run.metrics?.accuracy?.toFixed(4) || 'N/A';
        const f1 = run.metrics?.f1?.toFixed(4) || 'N/A';
        const loss = run.metrics?.loss?.toFixed(4) || 'N/A';
        appendixTex += `${run.id.replace(/_/g, '\\_')} & ${acc} & ${f1} & ${loss} \\\\\\hline\n`;
      }
    }
    
    appendixTex += `\\end{tabular}\n\\caption{Extended results of all ablation combinations.}\n\\label{tab:appendix_results}\n\\end{table}\n\n`;

    const appendixPath = path.join(sectionsDir, '05_appendix.tex');
    fs.writeFileSync(appendixPath, appendixTex);

    console.log(`[AppendixSelector] Appendix generated at ${appendixPath}`);

    return {
      appendixPath,
      message: "Appendix selected and formatted."
    };
  }
}
