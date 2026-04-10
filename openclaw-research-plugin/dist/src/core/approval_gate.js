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
exports.ApprovalGate = void 0;
const readline = __importStar(require("readline/promises"));
const process_1 = require("process");
class ApprovalGate {
    /**
     * Pauses the execution and waits for the user to confirm via Y/N prompt in the console.
     * If the user denies, it throws an error to abort the current flow.
     *
     * @param stageName The name of the stage that requires approval
     * @param summary A brief summary of what was generated and what is about to happen
     */
    async requestApproval(stageName, summary) {
        console.log(`\n==================================================`);
        console.log(`✋ HUMAN-IN-THE-LOOP APPROVAL REQUIRED: [${stageName}]`);
        console.log(`==================================================`);
        console.log(`${summary}`);
        console.log(`--------------------------------------------------`);
        const rl = readline.createInterface({ input: process_1.stdin, output: process_1.stdout });
        try {
            while (true) {
                const answer = await rl.question(`Do you approve? Enter 'y' to proceed, or type your feedback/rejection reason to iterate: `);
                const normalized = answer.trim();
                if (normalized.toLowerCase() === 'y' || normalized.toLowerCase() === 'yes') {
                    console.log(`✅ [ApprovalGate] User approved proceeding.`);
                    return { approved: true };
                }
                else if (normalized.toLowerCase() === 'n' || normalized.toLowerCase() === 'no') {
                    console.log(`❌ [ApprovalGate] User rejected without feedback. Aborting workflow.`);
                    throw new Error(`Workflow aborted by user at stage: ${stageName}`);
                }
                else if (normalized.length > 0) {
                    console.log(`🔄 [ApprovalGate] User provided feedback for iteration.`);
                    return { approved: false, feedback: normalized };
                }
                else {
                    console.log(`Please enter 'y', 'n', or provide feedback.`);
                }
            }
        }
        finally {
            rl.close();
        }
    }
}
exports.ApprovalGate = ApprovalGate;
