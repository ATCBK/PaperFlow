export declare class ResultAnalyst {
    private config;
    /**
     * Summarizes results into a leaderboard and generates a bar chart comparing models
     */
    analyze(projectId: string, results: any): Promise<{
        leaderboard: string;
        chart: string;
        ablation_table: any;
        main_table: any;
        insights: string;
        top_performer: any;
    }>;
    private generatePlot;
    private escapeLatex;
    private generateLatexTables;
    private generateInsights;
    private generateComprehensiveTables;
    private generateComprehensiveVisualizations;
    private generateMainResultsTable;
    private generateAblationTable;
    private generatePerformanceComparisonTable;
    private generateEfficiencyTable;
    private generateRobustnessTable;
    private generateModuleImpactTable;
    private generateStatisticalTable;
    private generateHyperparamTable;
    private generateTrainingTable;
    private generateErrorTable;
    private generateAccuracyChart;
    private generateLossCurve;
    private generateF1Chart;
    private generateMAPChart;
    private generateParamEfficiencyChart;
    private generateTrainingTimeChart;
    private generateAblationHeatmap;
    private generatePerformanceDistribution;
    private generateConvergenceAnalysis;
    private generateErrorRateChart;
}
