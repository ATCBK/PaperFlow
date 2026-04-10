export interface MemoryEntry {
    timestamp: string;
    stage: string;
    agent: string;
    content: string;
}
export declare class MemoryManager {
    private config;
    /**
     * Retrieves the current project memory and past feedback
     */
    getMemoryContext(projectId: string): string;
    /**
     * Appends user feedback or self-critic critique to the project memory
     * Also writes to a readable interaction log for transparency.
     */
    appendMemory(projectId: string, stage: string, content: string, agent?: string): void;
}
