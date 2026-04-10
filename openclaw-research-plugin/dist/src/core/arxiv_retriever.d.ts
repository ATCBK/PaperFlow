export interface ArxivPaper {
    source: 'arxiv';
    arxiv_id: string;
    title: string;
    summary: string;
    authors: string[];
    published: string;
    updated: string;
    primary_category: string;
    abs_url: string;
    pdf_url: string;
    bibtex_key: string;
}
interface DownloadRecord {
    arxiv_id: string;
    title: string;
    status: 'downloaded' | 'skipped' | 'failed';
    pdf_path?: string;
    reason?: string;
}
interface EvidenceRecord {
    arxiv_id: string;
    title: string;
    year: number;
    authors: string[];
    abs_url: string;
    bibtex_key: string;
    abstract: string;
    quote_sentence: string;
    citation_gbt7714: string;
    citation_apa: string;
    citation_ieee: string;
}
export declare class ArxivRetriever {
    private config;
    private readonly defaultQuery;
    private readonly defaultMaxResults;
    private readonly defaultFromYear;
    private readonly defaultDownloadTopK;
    private readonly searchTimeoutMs;
    private readonly downloadTimeoutMs;
    search(projectId: string, query?: string, maxResults?: number, fromYear?: number): Promise<{
        status: string;
        query: string;
        max_results: number;
        from_year: number;
        total: number;
        search_path: string;
        papers: ArxivPaper[];
    }>;
    download(projectId: string, topK?: number, papers?: ArxivPaper[]): Promise<{
        generated_at: string;
        total: number;
        downloaded: number;
        skipped: number;
        failed: number;
        records: DownloadRecord[];
        status: string;
        top_k: number;
        summary_path: string;
    }>;
    exportCitations(projectId: string, papers?: ArxivPaper[]): Promise<{
        status: string;
        total: number;
        bib_path: string;
        markdown_path: string;
        citations: {
            arxiv_id: string;
            title: string;
            year: number;
            abs_url: string;
            pdf_url: string;
            bibtex_key: string;
        }[];
    }>;
    exportEvidencePack(projectId: string, papers?: ArxivPaper[], topK?: number): Promise<{
        status: string;
        total: number;
        evidence_json_path: string;
        evidence_markdown_path: string;
        evidence_tex_path: string;
        records: EvidenceRecord[];
    }>;
    private ensureDirs;
    private parseArxivFeed;
    private extractTag;
    private extractArxivId;
    private buildBibtexKey;
    private toBibtexEntry;
    private toCitationMarkdown;
    private toEvidenceMarkdown;
    private toEvidenceLatex;
    private toCitationGBT7714;
    private toCitationAPA;
    private toCitationIEEE;
    private formatAuthors;
    private uniqueByArxivId;
    private pickQuoteSentence;
    private loadLatestPapers;
    private downloadPdfWithRetry;
    private fetchBinaryWithTimeout;
    private fetchWithTimeout;
    private normalizePositiveInt;
    private normalizeYear;
    private getYearFromDate;
    private sanitizeFileName;
    private escapeBibtex;
    private escapeLatex;
    private normalizeWhitespace;
    private decodeEntities;
}
export {};
