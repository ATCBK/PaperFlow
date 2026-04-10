import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { ConfigManager } from '../config/config_manager';

export class LatexCompiler {
  private config = ConfigManager.getInstance().get();

  /**
   * Compiles the generated LaTeX files into a PDF using the local pdflatex command.
   */
  async compile(projectId: string, draftPath: string, bibPath: string) {
    console.log(`[LatexCompiler] Compiling LaTeX to PDF for project ${projectId}...`);
    
    if (!draftPath || typeof draftPath !== 'string') {
      throw new Error(`[LatexCompiler] Invalid draftPath: ${draftPath}`);
    }

    const paperDir = path.dirname(draftPath);
    const buildDir = path.join(this.config.project.workspace_dir, 'projects', projectId, 'build');
    if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });
    
    // Copy the generated BibTeX file to the paper directory for compilation
    if (fs.existsSync(bibPath)) {
      fs.copyFileSync(bibPath, path.join(paperDir, 'references.bib'));
      fs.copyFileSync(bibPath, path.join(buildDir, 'references.bib'));
    }

    try {
      const texFile = path.basename(draftPath);

      const runPdflatex = (pass: string) => {
        console.log(`[LatexCompiler] Running ${pass} pdflatex...`);
        try {
          execSync(`pdflatex -interaction=nonstopmode -output-directory="${buildDir}" "${texFile}"`, { cwd: paperDir, stdio: 'ignore' });
        } catch (e: any) {
          console.warn(`[LatexCompiler] Warning during ${pass} pdflatex (often benign if PDF is still generated)`);
        }
      };

      // We run pdflatex multiple times to resolve references correctly
      
      runPdflatex("first pass");
      
      if (fs.existsSync(path.join(paperDir, 'references.bib'))) {
        console.log(`[LatexCompiler] Running bibtex...`);
        const auxFile = texFile.replace('.tex', '');
        try {
          execSync(`bibtex "${auxFile}"`, { cwd: buildDir, stdio: 'ignore' });
        } catch (e) {
          console.warn(`[LatexCompiler] bibtex warning (often benign if no citations): ${e}`);
        }
        
        runPdflatex("second pass");
        runPdflatex("third pass");
      }
      
      const pdfPath = path.join(buildDir, texFile.replace('.tex', '.pdf'));

      
      if (fs.existsSync(pdfPath)) {
        console.log(`[LatexCompiler] Successfully compiled PDF: ${pdfPath}`);
        // Optionally copy it back to paperDir for easier access
        fs.copyFileSync(pdfPath, path.join(paperDir, texFile.replace('.tex', '.pdf')));
        return {
          status: 'success',
          pdfPath: pdfPath
        };
      } else {
        throw new Error("PDF not found after pdflatex execution.");
      }
    } catch (err: any) {
      console.error(`[LatexCompiler] Compilation failed: ${err.message}`);
      return {
        status: 'failed',
        error: "Failed to compile LaTeX. Ensure pdflatex and bibtex are installed locally."
      };
    }
  }
}
