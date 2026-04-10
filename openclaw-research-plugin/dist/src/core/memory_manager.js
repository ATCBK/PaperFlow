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
exports.MemoryManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_manager_1 = require("../config/config_manager");
class MemoryManager {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Retrieves the current project memory and past feedback
     */
    getMemoryContext(projectId) {
        const memoryDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const memFile = path.join(memoryDir, 'memory.json');
        if (!fs.existsSync(memFile)) {
            return '';
        }
        const memData = JSON.parse(fs.readFileSync(memFile, 'utf8'));
        const history = Array.isArray(memData) ? memData : (memData.history || []);
        return history.map((m) => m.content || m).join('\n');
    }
    /**
     * Appends user feedback or self-critic critique to the project memory
     * Also writes to a readable interaction log for transparency.
     */
    appendMemory(projectId, stage, content, agent = 'System') {
        const memFile = path.join(this.config.project.workspace_dir, 'projects', projectId, 'memory.json');
        let memData = [];
        if (fs.existsSync(memFile)) {
            const fileContent = JSON.parse(fs.readFileSync(memFile, 'utf8'));
            memData = Array.isArray(fileContent) ? fileContent : (fileContent.history || []);
        }
        memData.push({
            timestamp: new Date().toISOString(),
            stage,
            agent,
            content
        });
        const dir = path.dirname(memFile);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(memFile, JSON.stringify(memData, null, 2));
        // Log with color to stdout so the human user can watch the multi-agent interaction live
        const logStr = `\n\x1b[36m[Agent Memory & Interaction Log]\x1b[0m \x1b[33m[${stage}]\x1b[0m \x1b[35m<${agent}>\x1b[0m ${content}`;
        console.log(logStr);
        // Also append to a flat text log
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const textLogPath = path.join(projectDir, 'logs', 'agent_interactions.log');
        if (!fs.existsSync(path.dirname(textLogPath))) {
            fs.mkdirSync(path.dirname(textLogPath), { recursive: true });
        }
        // Updated log format to include agent
        fs.appendFileSync(textLogPath, `[${new Date().toISOString()}] [${stage}] <${agent}> ${content}\n`);
    }
}
exports.MemoryManager = MemoryManager;
