import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';

export interface MemoryEntry {
  timestamp: string;
  stage: string;
  agent: string;
  content: string;
}

export class MemoryManager {
  private config = ConfigManager.getInstance().get();

  /**
   * Retrieves the current project memory and past feedback
   */
  getMemoryContext(projectId: string): string {
    const memoryDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
    const memFile = path.join(memoryDir, 'memory.json');
    if (!fs.existsSync(memFile)) {
      return '';
    }
    const memData = JSON.parse(fs.readFileSync(memFile, 'utf8'));
    const history = Array.isArray(memData) ? memData : (memData.history || []);
    return history.map((m: any) => m.content || m).join('\n');
  }

  /**
   * Appends user feedback or self-critic critique to the project memory
   * Also writes to a readable interaction log for transparency.
   */
  appendMemory(projectId: string, stage: string, content: string, agent: string = 'System') {
    const memFile = path.join(this.config.project.workspace_dir, 'projects', projectId, 'memory.json');
    let memData: any[] = [];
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