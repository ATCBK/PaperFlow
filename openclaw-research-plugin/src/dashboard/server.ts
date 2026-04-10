import express from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { ConfigManager } from '../config/config_manager';

export class DashboardServer {
    private app: express.Application;
    private port: number = 8080;
    private config = ConfigManager.getInstance().get();
    private server: any;

    constructor() {
        this.app = express();
        
        // Serve static dashboard HTML
        this.app.get('/', (req, res) => {
            const htmlPath = path.join(__dirname, 'dashboard.html');
            if (fs.existsSync(htmlPath)) {
                res.sendFile(htmlPath);
            } else {
                res.send('Dashboard HTML not found.');
            }
        });

        // API to fetch latest logs
        this.app.get('/api/logs', (req, res) => {
            const projectId = req.query.projectId as string || 'yolov8-final-strict-test';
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
            } else {
                res.json({ status: 'error', message: 'Log file not found.', logs: [] });
            }
        });

        // Setup JSON body parsing for the chat API
        this.app.use(express.json());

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
                } catch(e) {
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