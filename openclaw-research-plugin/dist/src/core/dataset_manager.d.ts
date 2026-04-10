export declare class DatasetManager {
    private config;
    /**
     * Ingests a dataset from a source path into the project's workspace,
     * extracts basic stats by scanning the copied files, and generates a dataset_card.md.
     */
    ingest(projectId: string, sourcePath: string, datasetName: string): Promise<{
        status: string;
        card_path: string;
        datasetName?: undefined;
        cardPath?: undefined;
        summaryPath?: undefined;
        stats?: undefined;
    } | {
        status: string;
        datasetName: string;
        cardPath: string;
        summaryPath: string;
        stats: {
            fileCount: number;
            trainSamples: number;
            valSamples: number;
            testSamples: number;
        };
        card_path?: undefined;
    }>;
}
