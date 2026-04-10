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
exports.SubmissionBundler = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const config_manager_1 = require("../config/config_manager");
class SubmissionBundler {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Packages source code, PDF, and configurations into a final ZIP file for submission.
     */
    async bundle(projectId) {
        console.log(`[SubmissionBundler] Bundling submission for project ${projectId}...`);
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const bundleDir = path.join(projectDir, 'delivery');
        if (!fs.existsSync(bundleDir))
            fs.mkdirSync(bundleDir, { recursive: true });
        const zipFileName = `submission_${projectId}.zip`;
        const zipFilePath = path.join(bundleDir, zipFileName);
        try {
            // Create a clean zip of the project folder, excluding raw datasets to save space.
            const cmd = `cd "${this.config.project.workspace_dir}/projects" && zip -r "${zipFilePath}" "${projectId}" -x "*/dataset/raw/*" -x "*/node_modules/*"`;
            console.log(`   $ ${cmd}`);
            (0, child_process_1.execSync)(cmd, { encoding: 'utf8' });
            console.log(`[SubmissionBundler] Bundle created successfully at ${zipFilePath}`);
        }
        catch (e) {
            console.error(`[SubmissionBundler] Failed to create zip bundle: ${e.message}`);
            throw new Error(`Failed to bundle project: ${e.message}`);
        }
        return {
            bundlePath: zipFilePath,
            message: "Submission bundled successfully."
        };
    }
}
exports.SubmissionBundler = SubmissionBundler;
