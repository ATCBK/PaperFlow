import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

export class ApprovalGate {
  /**
   * Pauses the execution and waits for the user to confirm via Y/N prompt in the console.
   * If the user denies, it throws an error to abort the current flow.
   * 
   * @param stageName The name of the stage that requires approval
   * @param summary A brief summary of what was generated and what is about to happen
   */
  async requestApproval(stageName: string, summary: string): Promise<{ approved: boolean, feedback?: string }> {
    console.log(`\n==================================================`);
    console.log(`✋ HUMAN-IN-THE-LOOP APPROVAL REQUIRED: [${stageName}]`);
    console.log(`==================================================`);
    console.log(`${summary}`);
    console.log(`--------------------------------------------------`);

    const rl = readline.createInterface({ input, output });

    try {
      while (true) {
        const answer = await rl.question(`Do you approve? Enter 'y' to proceed, or type your feedback/rejection reason to iterate: `);
        const normalized = answer.trim();
        
        if (normalized.toLowerCase() === 'y' || normalized.toLowerCase() === 'yes') {
          console.log(`✅ [ApprovalGate] User approved proceeding.`);
          return { approved: true };
        } else if (normalized.toLowerCase() === 'n' || normalized.toLowerCase() === 'no') {
           console.log(`❌ [ApprovalGate] User rejected without feedback. Aborting workflow.`);
           throw new Error(`Workflow aborted by user at stage: ${stageName}`);
        } else if (normalized.length > 0) {
          console.log(`🔄 [ApprovalGate] User provided feedback for iteration.`);
          return { approved: false, feedback: normalized };
        } else {
          console.log(`Please enter 'y', 'n', or provide feedback.`);
        }
      }
    } finally {
      rl.close();
    }
  }
}
