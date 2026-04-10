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
exports.ArxivRetriever = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
class ArxivRetriever {
    config = config_manager_1.ConfigManager.getInstance().get();
    defaultQuery = 'YOLOv8 改进';
    defaultMaxResults = 20;
    defaultFromYear = 2019;
    defaultDownloadTopK = 10;
    searchTimeoutMs = 15000;
    downloadTimeoutMs = 20000;
    async search(projectId, query, maxResults, fromYear) {
        const effectiveQuery = (query || this.defaultQuery).trim();
        const effectiveMaxResults = this.normalizePositiveInt(maxResults, this.defaultMaxResults);
        const effectiveFromYear = this.normalizeYear(fromYear, this.defaultFromYear);
        const dirs = this.ensureDirs(projectId);
        const encodedQuery = encodeURIComponent(`all:${effectiveQuery}`);
        const requestUrl = `https://export.arxiv.org/api/query?search_query=${encodedQuery}&start=0&max_results=${effectiveMaxResults}&sortBy=submittedDate&sortOrder=descending`;
        const response = await this.fetchWithTimeout(requestUrl, this.searchTimeoutMs);
        if (!response.ok) {
            throw new Error(`[ArxivRetriever] arXiv API request failed: ${response.status} ${response.statusText}`);
        }
        const xmlText = await response.text();
        const parsedPapers = this.parseArxivFeed(xmlText);
        const filteredPapers = parsedPapers.filter((paper) => this.getYearFromDate(paper.published) >= effectiveFromYear);
        const snapshot = {
            query: effectiveQuery,
            max_results: effectiveMaxResults,
            from_year: effectiveFromYear,
            generated_at: new Date().toISOString(),
            papers: filteredPapers
        };
        fs.writeFileSync(path.join(dirs.baseDir, 'latest_search.json'), JSON.stringify(snapshot, null, 2), 'utf8');
        fs.writeFileSync(path.join(dirs.searchDir, `search_${Date.now()}.json`), JSON.stringify(snapshot, null, 2), 'utf8');
        return {
            status: 'success',
            query: effectiveQuery,
            max_results: effectiveMaxResults,
            from_year: effectiveFromYear,
            total: filteredPapers.length,
            search_path: path.join(dirs.baseDir, 'latest_search.json'),
            papers: filteredPapers
        };
    }
    async download(projectId, topK, papers) {
        const dirs = this.ensureDirs(projectId);
        const effectiveTopK = this.normalizePositiveInt(topK, this.defaultDownloadTopK);
        const sourcePapers = papers && papers.length > 0 ? papers : this.loadLatestPapers(projectId);
        const targetPapers = sourcePapers.slice(0, effectiveTopK);
        const records = [];
        for (const paper of targetPapers) {
            const safeId = this.sanitizeFileName(paper.arxiv_id);
            const paperDir = path.join(dirs.downloadDir, safeId);
            const pdfPath = path.join(paperDir, 'paper.pdf');
            const metaPath = path.join(paperDir, 'meta.json');
            if (!fs.existsSync(paperDir)) {
                fs.mkdirSync(paperDir, { recursive: true });
            }
            if (fs.existsSync(pdfPath)) {
                fs.writeFileSync(metaPath, JSON.stringify(paper, null, 2), 'utf8');
                records.push({ arxiv_id: paper.arxiv_id, title: paper.title, status: 'skipped', pdf_path: pdfPath, reason: 'already_exists' });
                continue;
            }
            try {
                await this.downloadPdfWithRetry(paper.pdf_url, pdfPath, 3);
                fs.writeFileSync(metaPath, JSON.stringify(paper, null, 2), 'utf8');
                records.push({ arxiv_id: paper.arxiv_id, title: paper.title, status: 'downloaded', pdf_path: pdfPath });
            }
            catch (error) {
                records.push({ arxiv_id: paper.arxiv_id, title: paper.title, status: 'failed', reason: error.message || 'download_failed' });
            }
        }
        const summary = {
            generated_at: new Date().toISOString(),
            total: records.length,
            downloaded: records.filter((r) => r.status === 'downloaded').length,
            skipped: records.filter((r) => r.status === 'skipped').length,
            failed: records.filter((r) => r.status === 'failed').length,
            records
        };
        const summaryPath = path.join(dirs.baseDir, 'latest_downloads.json');
        fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf8');
        return { status: 'success', top_k: effectiveTopK, summary_path: summaryPath, ...summary };
    }
    async exportCitations(projectId, papers) {
        const dirs = this.ensureDirs(projectId);
        const sourcePapers = papers && papers.length > 0 ? papers : this.loadLatestPapers(projectId);
        const uniquePapers = this.uniqueByArxivId(sourcePapers);
        const bibContent = uniquePapers.map((paper) => this.toBibtexEntry(paper)).join('\n\n');
        const mdContent = this.toCitationMarkdown(uniquePapers);
        const bibPath = path.join(dirs.citationDir, 'references.bib');
        const mdPath = path.join(dirs.citationDir, 'references.md');
        fs.writeFileSync(bibPath, bibContent + '\n', 'utf8');
        fs.writeFileSync(mdPath, mdContent, 'utf8');
        return {
            status: 'success',
            total: uniquePapers.length,
            bib_path: bibPath,
            markdown_path: mdPath,
            citations: uniquePapers.map((paper) => ({
                arxiv_id: paper.arxiv_id,
                title: paper.title,
                year: this.getYearFromDate(paper.published),
                abs_url: paper.abs_url,
                pdf_url: paper.pdf_url,
                bibtex_key: paper.bibtex_key
            }))
        };
    }
    async exportEvidencePack(projectId, papers, topK) {
        const dirs = this.ensureDirs(projectId);
        const sourcePapers = papers && papers.length > 0 ? papers : this.loadLatestPapers(projectId);
        const uniquePapers = this.uniqueByArxivId(sourcePapers);
        const effectiveTopK = this.normalizePositiveInt(topK, uniquePapers.length);
        const selectedPapers = uniquePapers.slice(0, effectiveTopK);
        const records = selectedPapers.map((paper) => ({
            arxiv_id: paper.arxiv_id,
            title: paper.title,
            year: this.getYearFromDate(paper.published),
            authors: paper.authors,
            abs_url: paper.abs_url,
            bibtex_key: paper.bibtex_key,
            abstract: paper.summary,
            quote_sentence: this.pickQuoteSentence(paper.summary),
            citation_gbt7714: this.toCitationGBT7714(paper),
            citation_apa: this.toCitationAPA(paper),
            citation_ieee: this.toCitationIEEE(paper)
        }));
        const evidenceJsonPath = path.join(dirs.evidenceDir, 'evidence_pack.json');
        const evidenceMdPath = path.join(dirs.evidenceDir, 'evidence_pack.md');
        const evidenceTexPath = path.join(dirs.evidenceDir, 'evidence_pack.tex');
        fs.writeFileSync(evidenceJsonPath, JSON.stringify({
            generated_at: new Date().toISOString(),
            total: records.length,
            records
        }, null, 2), 'utf8');
        fs.writeFileSync(evidenceMdPath, this.toEvidenceMarkdown(records), 'utf8');
        fs.writeFileSync(evidenceTexPath, this.toEvidenceLatex(records), 'utf8');
        return {
            status: 'success',
            total: records.length,
            evidence_json_path: evidenceJsonPath,
            evidence_markdown_path: evidenceMdPath,
            evidence_tex_path: evidenceTexPath,
            records
        };
    }
    ensureDirs(projectId) {
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const baseDir = path.join(projectDir, 'rag_arxiv');
        const searchDir = path.join(baseDir, 'search_results');
        const downloadDir = path.join(baseDir, 'downloads');
        const citationDir = path.join(baseDir, 'citations');
        const evidenceDir = path.join(baseDir, 'evidence');
        [baseDir, searchDir, downloadDir, citationDir, evidenceDir].forEach((dir) => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
        return { projectDir, baseDir, searchDir, downloadDir, citationDir, evidenceDir };
    }
    parseArxivFeed(xmlText) {
        const entries = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];
        const papers = [];
        for (const entry of entries) {
            const rawId = this.extractTag(entry, 'id');
            const arxivId = this.extractArxivId(rawId);
            if (!arxivId) {
                continue;
            }
            const title = this.normalizeWhitespace(this.decodeEntities(this.extractTag(entry, 'title')));
            const summary = this.normalizeWhitespace(this.decodeEntities(this.extractTag(entry, 'summary')));
            const published = this.extractTag(entry, 'published');
            const updated = this.extractTag(entry, 'updated');
            const authors = [...entry.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>\s*<\/author>/g)].map((m) => this.normalizeWhitespace(this.decodeEntities(m[1] || ''))).filter(Boolean);
            const primaryCategoryMatch = entry.match(/<arxiv:primary_category[^>]*term="([^"]+)"/);
            const primaryCategory = primaryCategoryMatch ? primaryCategoryMatch[1] : '';
            const absUrl = rawId || `https://arxiv.org/abs/${arxivId}`;
            const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
            papers.push({
                source: 'arxiv',
                arxiv_id: arxivId,
                title,
                summary,
                authors,
                published,
                updated,
                primary_category: primaryCategory,
                abs_url: absUrl,
                pdf_url: pdfUrl,
                bibtex_key: this.buildBibtexKey(arxivId, authors, published)
            });
        }
        return papers;
    }
    extractTag(entry, tag) {
        const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`);
        const match = entry.match(regex);
        return (match?.[1] || '').trim();
    }
    extractArxivId(absUrl) {
        if (!absUrl) {
            return '';
        }
        const match = absUrl.match(/arxiv\.org\/abs\/([^v<\s]+(?:v\d+)?)/i);
        if (match && match[1]) {
            return match[1];
        }
        const fallback = absUrl.split('/').pop() || '';
        return fallback.trim();
    }
    buildBibtexKey(arxivId, authors, published) {
        const author = (authors[0] || 'arxiv').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'arxiv';
        const year = this.getYearFromDate(published) || 0;
        const normalizedId = arxivId.replace(/[^a-zA-Z0-9]/g, '');
        return `${author}${year}${normalizedId}`.toLowerCase();
    }
    toBibtexEntry(paper) {
        const title = this.escapeBibtex(paper.title);
        const author = this.escapeBibtex(paper.authors.join(' and '));
        const year = this.getYearFromDate(paper.published);
        const absUrl = this.escapeBibtex(paper.abs_url);
        const category = this.escapeBibtex(paper.primary_category);
        const arxivId = this.escapeBibtex(paper.arxiv_id);
        return `@article{${paper.bibtex_key},
  title = {${title}},
  author = {${author}},
  year = {${year}},
  journal = {arXiv preprint arXiv:${arxivId}},
  archivePrefix = {arXiv},
  eprint = {${arxivId}},
  primaryClass = {${category}},
  url = {${absUrl}}
}`;
    }
    toCitationMarkdown(papers) {
        const lines = [];
        lines.push('# 引用清单（arXiv）');
        lines.push('');
        papers.forEach((paper, index) => {
            const year = this.getYearFromDate(paper.published);
            const authors = paper.authors.length > 0 ? paper.authors.join(', ') : 'Unknown';
            lines.push(`${index + 1}. **${paper.title}**`);
            lines.push(`   - 作者: ${authors}`);
            lines.push(`   - 年份: ${year}`);
            lines.push(`   - arXiv: ${paper.arxiv_id}`);
            lines.push(`   - 摘要链接: ${paper.abs_url}`);
            lines.push(`   - PDF链接: ${paper.pdf_url}`);
            lines.push(`   - BibTeX Key: \`${paper.bibtex_key}\``);
            lines.push('');
        });
        return lines.join('\n');
    }
    toEvidenceMarkdown(records) {
        const lines = [];
        lines.push('# 论文真实性增强材料（arXiv）');
        lines.push('');
        lines.push('本文件用于辅助说明：本文结论与表述有真实文献依据，以下内容来自检索到的论文摘要与可引用句。');
        lines.push('');
        records.forEach((record, index) => {
            const authors = record.authors.length > 0 ? record.authors.join(', ') : 'Unknown';
            lines.push(`## ${index + 1}. ${record.title}`);
            lines.push(`- 作者: ${authors}`);
            lines.push(`- 年份: ${record.year}`);
            lines.push(`- arXiv: ${record.arxiv_id}`);
            lines.push(`- 链接: ${record.abs_url}`);
            lines.push(`- BibTeX Key: \`${record.bibtex_key}\``);
            lines.push('');
            lines.push('### 标准引用（可复制）');
            lines.push('GB/T 7714-2015:');
            lines.push('```text');
            lines.push(record.citation_gbt7714);
            lines.push('```');
            lines.push('APA:');
            lines.push('```text');
            lines.push(record.citation_apa);
            lines.push('```');
            lines.push('IEEE:');
            lines.push('```text');
            lines.push(record.citation_ieee);
            lines.push('```');
            lines.push('');
            lines.push('### 摘要');
            lines.push(record.abstract || 'N/A');
            lines.push('');
            lines.push('### 可引用句');
            lines.push(`> ${record.quote_sentence || 'N/A'} (${record.bibtex_key})`);
            lines.push('');
        });
        return lines.join('\n');
    }
    toEvidenceLatex(records) {
        let tex = `\\section{Evidence-backed Literature Notes}\n`;
        tex += `This appendix-style section provides traceable evidence snippets from retrieved arXiv abstracts.\n\n`;
        records.forEach((record, index) => {
            tex += `\\subsection{${this.escapeLatex(record.title)}}\n`;
            tex += `\\textbf{arXiv ID:} ${this.escapeLatex(record.arxiv_id)}\\\\\n`;
            tex += `\\textbf{URL:} \\url{${record.abs_url}}\\\\\n`;
            tex += `\\textbf{BibTeX Key:} \\texttt{${this.escapeLatex(record.bibtex_key)}}\n\n`;
            tex += `\\textbf{Abstract:} ${this.escapeLatex(record.abstract)}\n\n`;
            tex += `\\textbf{Quoted Sentence:} "${this.escapeLatex(record.quote_sentence)}"~\\cite{${this.escapeLatex(record.bibtex_key)}}\n\n`;
            if (index < records.length - 1) {
                tex += `\\vspace{0.6em}\n\n`;
            }
        });
        return tex;
    }
    toCitationGBT7714(paper) {
        const authorText = this.formatAuthors(paper.authors, 'gbt');
        const year = this.getYearFromDate(paper.published);
        return `${authorText}. ${paper.title}[EB/OL]. arXiv:${paper.arxiv_id}, ${year}. ${paper.abs_url}.`;
    }
    toCitationAPA(paper) {
        const authorText = this.formatAuthors(paper.authors, 'apa');
        const year = this.getYearFromDate(paper.published);
        return `${authorText} (${year}). ${paper.title}. arXiv. ${paper.abs_url}`;
    }
    toCitationIEEE(paper) {
        const authorText = this.formatAuthors(paper.authors, 'ieee');
        const year = this.getYearFromDate(paper.published);
        return `${authorText}, "${paper.title}," arXiv:${paper.arxiv_id}, ${year}. [Online]. Available: ${paper.abs_url}`;
    }
    formatAuthors(authors, style) {
        const cleaned = (authors || []).map((a) => this.normalizeWhitespace(a)).filter(Boolean);
        if (cleaned.length === 0) {
            return 'Unknown';
        }
        if (cleaned.length <= 6) {
            return cleaned.join(', ');
        }
        const head = cleaned.slice(0, 3).join(', ');
        if (style === 'gbt') {
            return `${head} 等`;
        }
        return `${head} et al.`;
    }
    uniqueByArxivId(papers) {
        const seen = new Set();
        const unique = [];
        for (const paper of papers) {
            if (seen.has(paper.arxiv_id)) {
                continue;
            }
            seen.add(paper.arxiv_id);
            unique.push(paper);
        }
        return unique;
    }
    pickQuoteSentence(summary) {
        const normalized = this.normalizeWhitespace(summary || '');
        if (!normalized) {
            return '';
        }
        const sentenceParts = normalized.split(/(?<=[.?!])\s+/).map((s) => s.trim()).filter(Boolean);
        if (sentenceParts.length === 0) {
            return normalized;
        }
        const candidate = sentenceParts.find((s) => s.length >= 35) || sentenceParts[0];
        return candidate;
    }
    loadLatestPapers(projectId) {
        const dirs = this.ensureDirs(projectId);
        const latestSearchPath = path.join(dirs.baseDir, 'latest_search.json');
        if (!fs.existsSync(latestSearchPath)) {
            throw new Error(`[ArxivRetriever] No search snapshot found at ${latestSearchPath}`);
        }
        const snapshot = JSON.parse(fs.readFileSync(latestSearchPath, 'utf8'));
        return snapshot.papers || [];
    }
    async downloadPdfWithRetry(url, destination, retries) {
        let attempt = 0;
        while (attempt < retries) {
            try {
                const buffer = await this.fetchBinaryWithTimeout(url, this.downloadTimeoutMs);
                fs.writeFileSync(destination, buffer);
                return;
            }
            catch (error) {
                attempt += 1;
                if (attempt >= retries) {
                    throw new Error(`[ArxivRetriever] Download failed after ${retries} attempts: ${error.message || 'unknown_error'}`);
                }
                await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
            }
        }
    }
    async fetchBinaryWithTimeout(url, timeoutMs) {
        const controller = new AbortController();
        let timeout;
        try {
            timeout = setTimeout(() => controller.abort(), timeoutMs);
            const response = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'openclaw-research-plugin/0.1.0' } });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} ${response.statusText}`);
            }
            const arrayBuffer = await response.arrayBuffer();
            return Buffer.from(arrayBuffer);
        }
        catch (error) {
            if (error?.name === 'AbortError') {
                throw new Error(`Request timeout after ${timeoutMs}ms`);
            }
            throw error;
        }
        finally {
            if (timeout) {
                clearTimeout(timeout);
            }
        }
    }
    async fetchWithTimeout(url, timeoutMs) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'openclaw-research-plugin/0.1.0' } });
        }
        catch (error) {
            if (error?.name === 'AbortError') {
                throw new Error(`Request timeout after ${timeoutMs}ms`);
            }
            throw error;
        }
        finally {
            clearTimeout(timeout);
        }
    }
    normalizePositiveInt(value, fallback) {
        if (!value || !Number.isFinite(value) || value <= 0) {
            return fallback;
        }
        return Math.floor(value);
    }
    normalizeYear(value, fallback) {
        if (!value || !Number.isFinite(value)) {
            return fallback;
        }
        const normalized = Math.floor(value);
        if (normalized < 1991 || normalized > 2100) {
            return fallback;
        }
        return normalized;
    }
    getYearFromDate(dateString) {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) {
            return 0;
        }
        return date.getUTCFullYear();
    }
    sanitizeFileName(value) {
        return value.replace(/[^a-zA-Z0-9._-]/g, '_');
    }
    escapeBibtex(value) {
        return value.replace(/[{}]/g, '').replace(/\\/g, '\\\\');
    }
    escapeLatex(value) {
        return value
            .replace(/\\/g, '\\textbackslash{}')
            .replace(/([{}#$%&_])/g, '\\$1')
            .replace(/\^/g, '\\textasciicircum{}')
            .replace(/~/g, '\\textasciitilde{}');
    }
    normalizeWhitespace(value) {
        return value.replace(/\s+/g, ' ').trim();
    }
    decodeEntities(value) {
        return value
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
    }
}
exports.ArxivRetriever = ArxivRetriever;
