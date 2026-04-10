export declare class LatexCompiler {
    private config;
    /**
     * Compiles the generated LaTeX files into a PDF using the local pdflatex command.
     */
    compile(projectId: string, draftPath: string, bibPath: string): Promise<{
        status: string;
        pdfPath: string;
        error?: undefined;
    } | {
        status: string;
        error: string;
        pdfPath?: undefined;
    }>;
}
