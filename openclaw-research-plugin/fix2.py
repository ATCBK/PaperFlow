with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'r') as f:
    content = f.read()

# remove the stray return block at the top
content = content.replace("""    return {
      draft_path: mainTexPath,
      message: "Draft generated successfully with real LLM content and multi-file LaTeX structure."
    };
  }
}
    
    const expPath = path.join(sectionsDir, '03_experiments.tex');""", "    const expPath = path.join(sectionsDir, '03_experiments.tex');")

# append the return block at the very end
content += """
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

with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'w') as f:
    f.write(content)
