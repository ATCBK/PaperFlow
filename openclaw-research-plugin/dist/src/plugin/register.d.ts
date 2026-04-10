import { OpenClawPlugin, PluginContext } from 'openclaw';
export declare class ResearchPlugin implements OpenClawPlugin {
    name: string;
    version: string;
    private orchestrator;
    constructor();
    install(ctx: PluginContext): Promise<void>;
    private registerTool;
    private runFullPipeline;
    uninstall(ctx: PluginContext): Promise<void>;
    private initProject;
    private ingestDataset;
    private scanLiterature;
    private planExperiments;
    private runExperiments;
    private writePaper;
    private searchArxivPapers;
    private downloadArxivPapers;
    private exportArxivCitations;
    private exportArxivEvidence;
}
declare const _default: ResearchPlugin;
export default _default;
