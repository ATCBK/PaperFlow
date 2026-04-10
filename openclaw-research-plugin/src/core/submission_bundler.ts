import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { ConfigManager } from '../config/config_manager';

export class SubmissionBundler {
  private config = ConfigManager.getInstance().get();

  /**
   * Packages source code, PDF, and configurations into a final ZIP file for submission.
   */
  async bundle(projectId: string) {
    console.log(`[SubmissionBundler] Bundling submission for project ${projectId}...`);
    
    const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
    const bundleDir = path.join(projectDir, 'delivery');
    if (!fs.existsSync(bundleDir)) fs.mkdirSync(bundleDir, { recursive: true });

    const zipFileName = `submission_${projectId}.zip`;
    const zipFilePath = path.join(bundleDir, zipFileName);

    try {
      // Create a clean zip of the project folder, excluding raw datasets to save space.
      const cmd = `cd "${this.config.project.workspace_dir}/projects" && zip -r "${zipFilePath}" "${projectId}" -x "*/dataset/raw/*" -x "*/node_modules/*"`;
      console.log(`   $ ${cmd}`);
      execSync(cmd, { encoding: 'utf8' });
      console.log(`[SubmissionBundler] Bundle created successfully at ${zipFilePath}`);
    } catch (e: any) {
      console.error(`[SubmissionBundler] Failed to create zip bundle: ${e.message}`);
      throw new Error(`Failed to bundle project: ${e.message}`);
    }

    return {
      bundlePath: zipFilePath,
      message: "Submission bundled successfully."
    };
  }
}
