"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResearchPlugin = void 0;
const main_orchestrator_1 = require("../orchestrator/main_orchestrator");
class ResearchPlugin {
    name = 'openclaw-research-plugin';
    version = '0.1.0';
    orchestrator;
    constructor() {
        this.orchestrator = new main_orchestrator_1.MainOrchestrator();
    }
    async install(ctx) {
        console.log(`[ResearchPlugin] Installing on agent: ${ctx.agentId}`);
        // Register individual tools for each pipeline stage to enable OpenClaw multi-agent collaboration
        this.registerTool(ctx, 'setup_environment', 'Setup research environment including dependencies and configurations', {
            projectId: { type: 'string' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('SETUP_ENV', params);
            return { content: [{ type: 'text', text: `Environment setup completed: ${JSON.stringify(result)}` }] };
        });
        this.registerTool(ctx, 'init_project', 'Initialize a new research project with directory structure', {
            projectId: { type: 'string' },
            topic: { type: 'string' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('INIT', params);
            return { content: [{ type: 'text', text: `Project initialized at: ${result.projectDir}` }] };
        });
        this.registerTool(ctx, 'ingest_dataset', 'Ingest and prepare dataset for training', {
            projectId: { type: 'string' },
            sourcePath: { type: 'string' },
            datasetName: { type: 'string' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('INGEST_DATA', params);
            return { content: [{ type: 'text', text: `Dataset ingested: ${result.datasetName}` }] };
        });
        this.registerTool(ctx, 'scan_literature', 'Scan literature and generate baseline/module pools', {
            projectId: { type: 'string' },
            topic: { type: 'string' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('LITERATURE', params);
            return { content: [{ type: 'text', text: `Literature scan completed. Baselines: ${result.data.baselines.length}, Modules: ${result.data.modules.length}` }] };
        });
        this.registerTool(ctx, 'compose_methods', 'Compose candidate methods from baselines and modules', {
            projectId: { type: 'string' },
            baselines: { type: 'array', items: { type: 'object' } },
            modules: { type: 'array', items: { type: 'object' } }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('COMPOSE_METHODS', params);
            return { content: [{ type: 'text', text: `Methods composed: ${result.methodOptionsPath}` }] };
        });
        this.registerTool(ctx, 'plan_experiments', 'Design experimental matrix with ablation studies', {
            projectId: { type: 'string' },
            methods: { type: 'array', items: { type: 'object' } },
            baselines: { type: 'array', items: { type: 'object' } }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('PLANNING', params);
            return { content: [{ type: 'text', text: `Experiment plan created: ${result.plan.matrix.length} experiments` }] };
        });
        this.registerTool(ctx, 'run_experiments', 'Execute training experiments with automatic troubleshooting', {
            projectId: { type: 'string' },
            plan: { type: 'object' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('EXECUTION', params);
            return { content: [{ type: 'text', text: `Experiments completed: ${result.results.length} runs` }] };
        });
        this.registerTool(ctx, 'analyze_results', 'Analyze experimental results and generate visualizations', {
            projectId: { type: 'string' },
            results: { type: 'array', items: { type: 'object' } }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('ANALYZE', params);
            return { content: [{ type: 'text', text: `Results analysis completed` }] };
        });
        this.registerTool(ctx, 'write_paper', 'Generate LaTeX paper from experimental results', {
            projectId: { type: 'string' },
            results: { type: 'array', items: { type: 'object' } },
            literature: { type: 'object' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('WRITING', params);
            return { content: [{ type: 'text', text: `Paper draft generated: ${result.draft.draft_path}` }] };
        });
        this.registerTool(ctx, 'compile_paper', 'Compile LaTeX paper to PDF', {
            projectId: { type: 'string' },
            draftPath: { type: 'string' },
            literature: { type: 'object' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('COMPILE', params);
            return { content: [{ type: 'text', text: `Paper compiled: ${result.pdfPath}` }] };
        });
        this.registerTool(ctx, 'generate_appendix', 'Generate supplemental materials and appendix', {
            projectId: { type: 'string' },
            results: { type: 'array', items: { type: 'object' } }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('APPENDIX', params);
            return { content: [{ type: 'text', text: `Appendix generated: ${result.appendixPath}` }] };
        });
        this.registerTool(ctx, 'bundle_submission', 'Bundle all materials for submission', {
            projectId: { type: 'string' }
        }, async (params) => {
            const result = await this.orchestrator.dispatch('BUNDLE', params);
            return { content: [{ type: 'text', text: `Submission bundle created: ${result.bundlePath}` }] };
        });
        // Add direct bash execution tool for OpenClaw agent
        this.registerTool(ctx, 'execute_bash', 'Execute bash commands directly for running experiments and other operations', {
            command: { type: 'string', description: 'The bash command to execute' },
            workingDirectory: { type: 'string', description: 'Working directory for command execution' }
        }, async (params) => {
            const { execSync } = require('child_process');
            const { command, workingDirectory } = params;
            try {
                console.log(`[ExecuteBash] Executing: ${command} in ${workingDirectory}`);
                const output = execSync(command, {
                    encoding: 'utf8',
                    cwd: workingDirectory,
                    stdio: 'pipe',
                    timeout: 600000 // 10 minutes timeout
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Command executed successfully:\n${output}`
                        }],
                    success: true,
                    output
                };
            }
            catch (error) {
                const errorMsg = error.stderr || error.stdout || error.message;
                console.error(`[ExecuteBash] Command failed: ${errorMsg}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Command failed:\n${errorMsg}`
                        }],
                    success: false,
                    error: errorMsg
                };
            }
        });
        // Add file operation tools
        this.registerTool(ctx, 'write_file', 'Write content to a file', {
            filePath: { type: 'string', description: 'The absolute path of the file to write' },
            content: { type: 'string', description: 'The content to write to the file' }
        }, async (params) => {
            const fs = require('fs');
            const { filePath, content } = params;
            try {
                console.log(`[WriteFile] Writing to: ${filePath}`);
                fs.writeFileSync(filePath, content, 'utf8');
                return {
                    content: [{
                            type: 'text',
                            text: `File written successfully: ${filePath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[WriteFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to write file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        this.registerTool(ctx, 'read_file', 'Read content from a file', {
            filePath: { type: 'string', description: 'The absolute path of the file to read' }
        }, async (params) => {
            const fs = require('fs');
            const { filePath } = params;
            try {
                console.log(`[ReadFile] Reading from: ${filePath}`);
                const content = fs.readFileSync(filePath, 'utf8');
                return {
                    content: [{
                            type: 'text',
                            text: content
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[ReadFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to read file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        this.registerTool(ctx, 'create_directory', 'Create a directory', {
            dirPath: { type: 'string', description: 'The absolute path of the directory to create' }
        }, async (params) => {
            const fs = require('fs');
            const { dirPath } = params;
            try {
                console.log(`[CreateDir] Creating: ${dirPath}`);
                fs.mkdirSync(dirPath, { recursive: true });
                return {
                    content: [{
                            type: 'text',
                            text: `Directory created successfully: ${dirPath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[CreateDir] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to create directory: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add image viewing tool
        this.registerTool(ctx, 'view_image', 'View and analyze an image file', {
            imagePath: { type: 'string', description: 'The absolute path of the image file to view' }
        }, async (params) => {
            const fs = require('fs');
            const path = require('path');
            const { imagePath } = params;
            try {
                console.log(`[ViewImage] Viewing: ${imagePath}`);
                // Check if file exists
                if (!fs.existsSync(imagePath)) {
                    return {
                        content: [{
                                type: 'text',
                                text: `Image file not found: ${imagePath}`
                            }],
                        success: false,
                        error: 'File not found'
                    };
                }
                // Get file stats
                const stats = fs.statSync(imagePath);
                const ext = path.extname(imagePath).toLowerCase();
                const supportedFormats = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
                if (!supportedFormats.includes(ext)) {
                    return {
                        content: [{
                                type: 'text',
                                text: `Unsupported image format: ${ext}. Supported formats: ${supportedFormats.join(', ')}`
                            }],
                        success: false,
                        error: 'Unsupported format'
                    };
                }
                // Return image info
                const imageInfo = {
                    path: imagePath,
                    size: `${(stats.size / 1024).toFixed(2)} KB`,
                    format: ext,
                    modified: stats.mtime
                };
                return {
                    content: [{
                            type: 'text',
                            text: `Image found:\nPath: ${imageInfo.path}\nSize: ${imageInfo.size}\nFormat: ${imageInfo.format}\nModified: ${imageInfo.modified}\n\nNote: Use analyzeImage tool for detailed analysis.`
                        }, {
                            type: 'image',
                            imageId: imagePath
                        }],
                    success: true,
                    imageInfo
                };
            }
            catch (error) {
                console.error(`[ViewImage] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to view image: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add list directory tool
        this.registerTool(ctx, 'list_directory', 'List contents of a directory', {
            dirPath: { type: 'string', description: 'The absolute path of the directory to list' }
        }, async (params) => {
            const fs = require('fs');
            const path = require('path');
            const { dirPath } = params;
            try {
                console.log(`[ListDir] Listing: ${dirPath}`);
                const items = fs.readdirSync(dirPath);
                const detailedItems = items.map((item) => {
                    const itemPath = path.join(dirPath, item);
                    const stats = fs.statSync(itemPath);
                    return {
                        name: item,
                        isDirectory: stats.isDirectory(),
                        size: stats.size,
                        modified: stats.mtime
                    };
                });
                const dirs = detailedItems.filter((i) => i.isDirectory).map((i) => `📁 ${i.name}/`);
                const files = detailedItems.filter((i) => !i.isDirectory).map((i) => `📄 ${i.name} (${(i.size / 1024).toFixed(2)} KB)`);
                return {
                    content: [{
                            type: 'text',
                            text: `Directory: ${dirPath}\n\nDirectories:\n${dirs.join('\n') || '(none)'}\n\nFiles:\n${files.join('\n') || '(none)'}`
                        }],
                    success: true,
                    items: detailedItems
                };
            }
            catch (error) {
                console.error(`[ListDir] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to list directory: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add file copy tool
        this.registerTool(ctx, 'copy_file', 'Copy a file to another location', {
            sourcePath: { type: 'string', description: 'The absolute path of the source file' },
            destinationPath: { type: 'string', description: 'The absolute path of the destination' }
        }, async (params) => {
            const fs = require('fs');
            const { sourcePath, destinationPath } = params;
            try {
                console.log(`[CopyFile] Copying: ${sourcePath} -> ${destinationPath}`);
                fs.copyFileSync(sourcePath, destinationPath);
                return {
                    content: [{
                            type: 'text',
                            text: `File copied successfully: ${sourcePath} -> ${destinationPath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[CopyFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to copy file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add file move tool
        this.registerTool(ctx, 'move_file', 'Move/rename a file', {
            sourcePath: { type: 'string', description: 'The absolute path of the source file' },
            destinationPath: { type: 'string', description: 'The absolute path of the destination' }
        }, async (params) => {
            const fs = require('fs');
            const { sourcePath, destinationPath } = params;
            try {
                console.log(`[MoveFile] Moving: ${sourcePath} -> ${destinationPath}`);
                fs.renameSync(sourcePath, destinationPath);
                return {
                    content: [{
                            type: 'text',
                            text: `File moved successfully: ${sourcePath} -> ${destinationPath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[MoveFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to move file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add file delete tool
        this.registerTool(ctx, 'delete_file', 'Delete a file', {
            filePath: { type: 'string', description: 'The absolute path of the file to delete' }
        }, async (params) => {
            const fs = require('fs');
            const { filePath } = params;
            try {
                console.log(`[DeleteFile] Deleting: ${filePath}`);
                fs.unlinkSync(filePath);
                return {
                    content: [{
                            type: 'text',
                            text: `File deleted successfully: ${filePath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[DeleteFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to delete file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add file exists check tool
        this.registerTool(ctx, 'file_exists', 'Check if a file or directory exists', {
            path: { type: 'string', description: 'The absolute path to check' }
        }, async (params) => {
            const fs = require('fs');
            const { path } = params;
            try {
                const exists = fs.existsSync(path);
                const stats = exists ? fs.statSync(path) : null;
                return {
                    content: [{
                            type: 'text',
                            text: exists
                                ? `Path exists: ${path}\nType: ${stats?.isDirectory() ? 'directory' : 'file'}\nSize: ${stats?.size} bytes`
                                : `Path does not exist: ${path}`
                        }],
                    success: true,
                    exists,
                    isDirectory: stats?.isDirectory() || false
                };
            }
            catch (error) {
                console.error(`[FileExists] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to check path: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add search in file tool
        this.registerTool(ctx, 'search_in_file', 'Search for text in a file', {
            filePath: { type: 'string', description: 'The absolute path of the file to search' },
            searchTerm: { type: 'string', description: 'The text to search for' },
            caseSensitive: { type: 'boolean', description: 'Whether search is case sensitive' }
        }, async (params) => {
            const fs = require('fs');
            const { filePath, searchTerm, caseSensitive = false } = params;
            try {
                console.log(`[SearchInFile] Searching: "${searchTerm}" in ${filePath}`);
                const content = fs.readFileSync(filePath, 'utf8');
                const lines = content.split('\n');
                const results = [];
                lines.forEach((line, index) => {
                    const searchLine = caseSensitive ? line : line.toLowerCase();
                    const search = caseSensitive ? searchTerm : searchTerm.toLowerCase();
                    if (searchLine.includes(search)) {
                        results.push({
                            lineNumber: index + 1,
                            content: line.trim()
                        });
                    }
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Found ${results.length} matches:\n${results.slice(0, 20).map((r) => `Line ${r.lineNumber}: ${r.content}`).join('\n')}${results.length > 20 ? `\n... and ${results.length - 20} more` : ''}`
                        }],
                    success: true,
                    matches: results
                };
            }
            catch (error) {
                console.error(`[SearchInFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to search in file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add append to file tool
        this.registerTool(ctx, 'append_to_file', 'Append content to a file', {
            filePath: { type: 'string', description: 'The absolute path of the file' },
            content: { type: 'string', description: 'The content to append' }
        }, async (params) => {
            const fs = require('fs');
            const { filePath, content } = params;
            try {
                console.log(`[AppendFile] Appending to: ${filePath}`);
                fs.appendFileSync(filePath, content, 'utf8');
                return {
                    content: [{
                            type: 'text',
                            text: `Content appended successfully to: ${filePath}`
                        }],
                    success: true
                };
            }
            catch (error) {
                console.error(`[AppendFile] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to append to file: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Add get file info tool
        this.registerTool(ctx, 'get_file_info', 'Get detailed information about a file', {
            filePath: { type: 'string', description: 'The absolute path of the file' }
        }, async (params) => {
            const fs = require('fs');
            const path = require('path');
            const { filePath } = params;
            try {
                const stats = fs.statSync(filePath);
                const ext = path.extname(filePath);
                const basename = path.basename(filePath);
                const dirname = path.dirname(filePath);
                return {
                    content: [{
                            type: 'text',
                            text: `File: ${filePath}
Name: ${basename}
Directory: ${dirname}
Extension: ${ext}
Size: ${(stats.size / 1024).toFixed(2)} KB
Created: ${stats.birthtime}
Modified: ${stats.mtime}
Accessed: ${stats.atime}
Is Directory: ${stats.isDirectory()}
Is File: ${stats.isFile()}`
                        }],
                    success: true,
                    info: {
                        path: filePath,
                        name: basename,
                        directory: dirname,
                        extension: ext,
                        size: stats.size,
                        created: stats.birthtime,
                        modified: stats.mtime,
                        accessed: stats.atime,
                        isDirectory: stats.isDirectory(),
                        isFile: stats.isFile()
                    }
                };
            }
            catch (error) {
                console.error(`[GetFileInfo] Failed: ${error.message}`);
                return {
                    content: [{
                            type: 'text',
                            text: `Failed to get file info: ${error.message}`
                        }],
                    success: false,
                    error: error.message
                };
            }
        });
        // Keep the full pipeline tool for backward compatibility
        ctx.registerTool({
            name: 'start_research_pipeline',
            description: 'Start an autonomous research pipeline from initialization to paper generation.',
            parameters: {
                type: 'object',
                properties: {
                    projectId: { type: 'string' },
                    topic: { type: 'string' },
                    datasetSource: { type: 'string', description: 'The dataset source to use (e.g., VOC, coco8, or a python-downloadable domestic URL). Default is VOC.' }
                },
                required: ['projectId', 'topic'],
                additionalProperties: false
            },
            execute: async (runId, params) => {
                console.log(`[ResearchPlugin] Tool start_research_pipeline called with runId: ${runId}, params:`, params);
                try {
                    await this.runFullPipeline(params.projectId, params.topic, params.datasetSource || 'VOC');
                    return { content: [{ type: 'text', text: `Research pipeline completed successfully for project ${params.projectId}.` }] };
                }
                catch (e) {
                    console.error("Pipeline failed", e);
                    return { content: [{ type: 'text', text: `Research pipeline failed or was aborted: ${e.message}` }] };
                }
            }
        });
        console.log(`[ResearchPlugin] Installation complete. Registered 25 individual tools for multi-agent collaboration.`);
    }
    registerTool(ctx, name, description, parameters, execute) {
        ctx.registerTool({
            name,
            description,
            parameters: {
                type: 'object',
                properties: parameters,
                required: Object.keys(parameters),
                additionalProperties: false
            },
            execute: async (runId, params) => {
                console.log(`[ResearchPlugin] Tool ${name} called with runId: ${runId}, params:`, params);
                try {
                    const result = await execute(params);
                    return result;
                }
                catch (e) {
                    console.error(`[ResearchPlugin] Tool ${name} failed:`, e);
                    return { content: [{ type: 'text', text: `${name} failed: ${e.message}` }] };
                }
            }
        });
    }
    async runFullPipeline(projectId, topic, datasetSource = 'VOC') {
        const enableHitl = true; // Changed to true for semi-automatic mode
        await this.orchestrator.dispatch('SETUP_ENV', {});
        await this.orchestrator.dispatch('INIT', { projectId, topic });
        await this.orchestrator.dispatch('INGEST_DATA', { projectId, sourcePath: datasetSource, datasetName: datasetSource });
        const litResult = await this.orchestrator.dispatch('LITERATURE', { projectId, topic, enableHitl });
        await this.orchestrator.dispatch('COMPOSE_METHODS', { projectId, baselines: litResult.data.baselines, modules: litResult.data.modules, enableHitl });
        const planResult = await this.orchestrator.dispatch('PLANNING', { projectId, methods: litResult.data.modules, baselines: litResult.data.baselines, enableHitl });
        const expResult = await this.orchestrator.dispatch('EXECUTION', { projectId, plan: planResult.plan });
        await this.orchestrator.dispatch('ANALYZE', { projectId, results: expResult.results });
        const writeResult = await this.orchestrator.dispatch('WRITING', { projectId, results: expResult.results, literature: litResult.data, enableHitl });
        await this.orchestrator.dispatch('COMPILE', { projectId, draftPath: writeResult.draft.draft_path, literature: litResult.data });
        await this.orchestrator.dispatch('APPENDIX', { projectId, results: expResult.results });
        await this.orchestrator.dispatch('BUNDLE', { projectId });
    }
    async uninstall(ctx) {
        console.log(`[ResearchPlugin] Uninstalling from agent: ${ctx.agentId}`);
        // Cleanup routines
    }
    async initProject(args) {
        return await this.orchestrator.dispatch('INIT', args);
    }
    async ingestDataset(args) {
        return await this.orchestrator.dispatch('INGEST_DATA', args);
    }
    async scanLiterature(args) {
        return await this.orchestrator.dispatch('LITERATURE', args);
    }
    async planExperiments(args) {
        return await this.orchestrator.dispatch('PLANNING', args);
    }
    async runExperiments(args) {
        return await this.orchestrator.dispatch('EXECUTION', args);
    }
    async writePaper(args) {
        return await this.orchestrator.dispatch('WRITING', args);
    }
    async searchArxivPapers(args) {
        return await this.orchestrator.dispatch('ARXIV_SEARCH', args);
    }
    async downloadArxivPapers(args) {
        return await this.orchestrator.dispatch('ARXIV_DOWNLOAD', args);
    }
    async exportArxivCitations(args) {
        return await this.orchestrator.dispatch('ARXIV_EXPORT_CITATIONS', args);
    }
    async exportArxivEvidence(args) {
        return await this.orchestrator.dispatch('ARXIV_EXPORT_EVIDENCE', args);
    }
}
exports.ResearchPlugin = ResearchPlugin;
// Export default for OpenClaw to load
exports.default = new ResearchPlugin();
