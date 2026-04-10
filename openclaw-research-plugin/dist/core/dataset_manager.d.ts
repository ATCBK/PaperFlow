export declare class DatasetManager {
    /**
     * Ingests a dataset from a source path into the project's workspace,
     * extracts basic stats, and generates a dataset_card.md.
     */
    ingest(projectId: string, sourcePath: string, datasetName: string): Promise<{
        status: string;
        datasetName: string;
        cardPath: string;
        summaryPath: string;
    }>;
}
