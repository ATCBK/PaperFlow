export declare class ResearchPlugin implements OpenClawPlugin {
    name: string;
    version: string;
    private orchestrator;
    constructor();
    install(ctx: PluginContext): Promise<void>;
    uninstall(ctx: PluginContext): Promise<void>;
    private initProject;
    private ingestDataset;
    private scanLiterature;
    private planExperiments;
    private runExperiments;
    private writePaper;
}
declare const _default: ResearchPlugin;
export default _default;
