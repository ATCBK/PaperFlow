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
exports.LatexCompiler = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const config_manager_1 = require("../config/config_manager");
class LatexCompiler {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Compiles the generated LaTeX files into a PDF using the local pdflatex command.
     */
    async compile(projectId, draftPath, bibPath) {
        console.log(`[LatexCompiler] Compiling LaTeX to PDF for project ${projectId}...`);
        if (!draftPath || typeof draftPath !== 'string') {
            throw new Error(`[LatexCompiler] Invalid draftPath: ${draftPath}`);
        }
        const paperDir = path.dirname(draftPath);
        const buildDir = path.join(this.config.project.workspace_dir, 'projects', projectId, 'build');
        if (!fs.existsSync(buildDir))
            fs.mkdirSync(buildDir, { recursive: true });
        // Copy the generated BibTeX file to the paper directory for compilation
        if (fs.existsSync(bibPath)) {
            fs.copyFileSync(bibPath, path.join(paperDir, 'references.bib'));
            fs.copyFileSync(bibPath, path.join(buildDir, 'references.bib'));
        }
        try {
            const texFile = path.basename(draftPath);
            const runPdflatex = (pass) => {
                console.log(`[LatexCompiler] Running ${pass} pdflatex...`);
                try {
                    (0, child_process_1.execSync)(`pdflatex -interaction=nonstopmode -output-directory="${buildDir}" "${texFile}"`, { cwd: paperDir, stdio: 'ignore' });
                }
                catch (e) {
                    console.warn(`[LatexCompiler] Warning during ${pass} pdflatex (often benign if PDF is still generated)`);
                }
            };
            // We run pdflatex multiple times to resolve references correctly
            runPdflatex("first pass");
            if (fs.existsSync(path.join(paperDir, 'references.bib'))) {
                console.log(`[LatexCompiler] Running bibtex...`);
                const auxFile = texFile.replace('.tex', '');
                try {
                    (0, child_process_1.execSync)(`bibtex "${auxFile}"`, { cwd: buildDir, stdio: 'ignore' });
                }
                catch (e) {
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
            }
            else {
                throw new Error("PDF not found after pdflatex execution.");
            }
        }
        catch (err) {
            console.error(`[LatexCompiler] Compilation failed: ${err.message}`);
            return {
                status: 'failed',
                error: "Failed to compile LaTeX. Ensure pdflatex and bibtex are installed locally."
            };
        }
    }
}
exports.LatexCompiler = LatexCompiler;
