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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardServer = void 0;
const express_1 = __importDefault(require("express"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const config_manager_1 = require("../config/config_manager");
class DashboardServer {
    app;
    port = 8080;
    config = config_manager_1.ConfigManager.getInstance().get();
    server;
    constructor() {
        this.app = (0, express_1.default)();
        // Serve static dashboard HTML
        this.app.get('/', (req, res) => {
            const htmlPath = path.join(__dirname, 'dashboard.html');
            if (fs.existsSync(htmlPath)) {
                res.sendFile(htmlPath);
            }
            else {
                res.send('Dashboard HTML not found.');
            }
        });
        // API to fetch latest logs
        this.app.get('/api/logs', (req, res) => {
            const projectId = req.query.projectId || 'yolov8-final-strict-test';
            const logPath = path.join(this.config.project.workspace_dir, 'projects', projectId, 'logs', 'agent_interactions.log');
            if (fs.existsSync(logPath)) {
                const logs = fs.readFileSync(logPath, 'utf8');
                // Parse logs into structured format
                const lines = logs.split('\n').filter(l => l.trim() !== '');
                const parsedLogs = lines.map(line => {
                    // Match: [timestamp] [STAGE] <AgentName> Message
                    const match = line.match(/^\[(.*?)\] \[([A-Z_]+)\] <(.*?)> (.*)$/);
                    if (match) {
                        return { timestamp: match[1], stage: match[2], agent: match[3], message: match[4] };
                    }
                    // Fallback for old log format
                    const oldMatch = line.match(/^\[(.*?)\] \[([A-Z_]+)\] (.*)$/);
                    if (oldMatch) {
                        return { timestamp: oldMatch[1], stage: oldMatch[2], agent: 'System', message: oldMatch[3] };
                    }
                    return { timestamp: '', stage: 'INFO', agent: 'System', message: line };
                });
                res.json({ status: 'success', logs: parsedLogs });
            }
            else {
                res.json({ status: 'error', message: 'Log file not found.', logs: [] });
            }
        });
        // Setup JSON body parsing for the chat API
        this.app.use(express_1.default.json());
        // API to submit human feedback
        this.app.post('/api/chat', (req, res) => {
            const { projectId, message, targetAgent } = req.body;
            if (!projectId || !message) {
                return res.status(400).json({ status: 'error', message: 'Missing projectId or message' });
            }
            const logPath = path.join(this.config.project.workspace_dir, 'projects', projectId, 'logs', 'agent_interactions.log');
            const memFile = path.join(this.config.project.workspace_dir, 'projects', projectId, 'memory.json');
            const timestamp = new Date().toISOString();
            const formattedMessage = `HUMAN_HINT [To: ${targetAgent || 'ALL'}]: ${message}`;
            // Append to log
            if (fs.existsSync(path.dirname(logPath))) {
                fs.appendFileSync(logPath, `[${timestamp}] [USER_INPUT] <Human> ${formattedMessage}\n`);
            }
            // Append to memory.json
            if (fs.existsSync(memFile)) {
                try {
                    const memData = JSON.parse(fs.readFileSync(memFile, 'utf8'));
                    const history = Array.isArray(memData) ? memData : (memData.history || []);
                    history.push({
                        timestamp,
                        stage: 'USER_INPUT',
                        agent: 'Human',
                        content: formattedMessage
                    });
                    fs.writeFileSync(memFile, JSON.stringify(history, null, 2));
                }
                catch (e) {
                    console.error('Error updating memory.json from chat', e);
                }
            }
            res.json({ status: 'success' });
        });
    }
    start() {
        this.server = this.app.listen(this.port, () => {
            console.log(`\n\x1b[36m==================================================\x1b[0m`);
            console.log(`\x1b[36m🌐 OpenClaw Agent Dashboard running at: http://localhost:${this.port}\x1b[0m`);
            console.log(`\x1b[36m==================================================\x1b[0m\n`);
        });
    }
    stop() {
        if (this.server) {
            this.server.close();
        }
    }
}
exports.DashboardServer = DashboardServer;
