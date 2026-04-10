import re

with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'r') as f:
    text = f.read()

# We know the duplicated block starts around `// Write Main TeX` the first time
# Let's split by `// Write Main TeX`
parts = text.split("// Write Main TeX")

# The correct structure should be:
# Everything before the FIRST `// Write Main TeX`
# except we should remove the FIRST `fs.writeFileSync(path.join(sectionsDir, '01_abstract.tex'), abstractContent);` block because it's duplicated.

# Let's just use regex to extract everything up to `    // Write sections\n` (the first one)
# Wait, `    // Write sections\n` appears at line 149 and 242.
# Let's cut the string from the first `    // Write sections` to the second `    // Write sections`
import re

pattern = r"    // Write sections(.*?)    // Write sections"
match = re.search(pattern, text, re.DOTALL)
if match:
    # Remove the whole first write sections and the main TeX that shouldn't be there
    # actually, the stuff between them is exactly what we want to KEEP but move it before write sections!
    pass

# EASIER: just write a clean end block.
clean_end = """
    const expPath = path.join(sectionsDir, '03_experiments.tex');
    let expTex = `\\\\section{Experiments and Results}\\n`;
    expTex += `${resultsAnalysisContent}\\n\\n`;
    
    // Auto-insert generated LaTeX tables if they exist
    const analysisDir = path.join(projectDir, 'analysis');
    const mainTablePath = path.join(analysisDir, 'main_results_table.tex');
    const ablationTablePath = path.join(analysisDir, 'ablation_table.tex');
    
    if (fs.existsSync(mainTablePath)) {
      expTex += fs.readFileSync(mainTablePath, 'utf8') + '\\n\\n';
    } else {
      expTex += `\\\\begin{table}[h]
\\\\centering
\\\\resizebox{\\\\textwidth}{!}{
\\\\begin{tabular}{|l|c|c|}
\\\\hline
Model & Accuracy & F1 Score \\\\\\\\
\\\\hline
${resultsArray.filter((r: any) => r.status === 'success').map((r: any) => `${r.id.replace(/_/g, '\\\\_')} & ${(r.metrics.accuracy * 100).toFixed(2)}\\\\% & ${(r.metrics.f1 * 100).toFixed(2)}\\\\% \\\\\\\\`).join('\\n')}
\\\\hline
\\\\end{tabular}
}
\\\\caption{Main Results of Model Combinations}
\\\\label{tab:main_results}
\\\\end{table}\\n`;
    }
    
    if (fs.existsSync(ablationTablePath)) {
      expTex += fs.readFileSync(ablationTablePath, 'utf8') + '\\n\\n';
    }

    // Embed figures into LaTeX directly
    const figuresDir = path.join(paperDir, 'figures');
    if (fs.existsSync(path.join(figuresDir, 'attention_heatmap.png'))) {
      expTex += `\\n\\\\begin{figure}[ht]\\n\\\\centering\\\\includegraphics[width=0.8\\\\textwidth]{figures/attention_heatmap.png}\\n\\\\caption{Attention heatmap from the best model.}\\n\\\\label{fig:attention}\\n\\\\end{figure}\\n`;
    }
    if (fs.existsSync(path.join(figuresDir, 'detection_example.png'))) {
      expTex += `\\n\\\\begin{figure}[ht]\\n\\\\centering\\\\includegraphics[width=0.8\\\\textwidth]{figures/detection_example.png}\\n\\\\caption{Detection example from the best model.}\\n\\\\label{fig:detection}\\n\\\\end{figure}\\n`;
    }
    if (fs.existsSync(path.join(figuresDir, 'logic_diagram.png'))) {
      methodContent += `\\n\\\\begin{figure}[ht]\\n\\\\centering\\\\includegraphics[width=0.8\\\\textwidth]{figures/logic_diagram.png}\\n\\\\caption{Logic flow diagram of the proposed method.}\\n\\\\label{fig:logic}\\n\\\\end{figure}\\n`;
    }
    if (fs.existsSync(path.join(figuresDir, 'yolov8_arch.pdf'))) {
      methodContent += `\\n\\\\begin{figure}[ht]\\n\\\\centering\\\\includegraphics[width=\\\\textwidth]{figures/yolov8_arch.pdf}\\n\\\\caption{Detailed neural network architecture.}\\n\\\\label{fig:arch}\\n\\\\end{figure}\\n`;
    }

    // Write sections
    fs.writeFileSync(path.join(sectionsDir, '01_abstract.tex'), abstractContent);
    
    const introPath = path.join(sectionsDir, '02_intro.tex');
    fs.writeFileSync(introPath, `${introContent}\\n\\n${relatedWorkContent}\\n\\n${methodContent}\\n`);

    fs.writeFileSync(expPath, expTex);
    fs.writeFileSync(path.join(sectionsDir, '04_conclusion.tex'), conclusionContent);

    // Write Main TeX
    const mainDraft = `\\\\documentclass{article}
\\\\usepackage[utf8]{inputenc}
\\\\usepackage{graphicx}
\\\\usepackage{booktabs}
\\\\usepackage{amsmath}
\\\\usepackage{float}

\\\\title{Automated Research Report}
\\\\author{OpenClaw Research Plugin}

\\\\begin{document}

\\\\maketitle

\\\\input{sections/01_abstract}
\\\\input{sections/02_intro}
\\\\input{sections/03_experiments}
\\\\input{sections/04_conclusion}
\\\\input{sections/05_appendix}

\\\\bibliographystyle{plain}
\\\\bibliography{references}

\\\\end{document}
`;
    const mainTexPath = path.join(paperDir, 'main.tex');
    fs.writeFileSync(mainTexPath, mainDraft);

    return {
      draft_path: mainTexPath,
      message: "Draft generated successfully with real LLM content and multi-file LaTeX structure."
    };
  }
}
"""

# The cut point is `    // Write sections` the first time it appears
index = text.find("    // Write sections")
if index != -1:
    new_text = text[:index] + clean_end
    with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'w') as f:
        f.write(new_text)
