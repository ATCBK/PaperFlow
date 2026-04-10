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
exports.LiteratureScout = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const json_extractor_1 = require("../utils/json_extractor");
const llm_client_1 = require("../utils/llm_client");
const config_manager_1 = require("../config/config_manager");
class LiteratureScout {
    config = config_manager_1.ConfigManager.getInstance().get();
    /**
     * Scans literature and produces realistic topic landscapes, SOTA summaries,
     * and module pools as markdown and json files inside the workspace.
     *
     * This implementation makes a REAL call to the local vLLM server.
     */
    async scan(projectId, topic) {
        console.log(`[LiteratureScout] Scanning literature via LLM for project ${projectId}, topic: ${topic}`);
        const projectDir = path.join(this.config.project.workspace_dir, 'projects', projectId);
        const litDir = path.join(projectDir, 'literature');
        const methodsDir = path.join(projectDir, 'methods');
        if (!fs.existsSync(litDir))
            fs.mkdirSync(litDir, { recursive: true });
        if (!fs.existsSync(methodsDir))
            fs.mkdirSync(methodsDir, { recursive: true });
        // REAL LOGIC: Call LLM API
        let parsedResponse;
        try {
            console.log(`[LiteratureScout] Requesting generation from LLM (${this.config.llm.model_name})...`);
            const messages = [
                {
                    role: 'system',
                    content: 'You are an expert AI research assistant. You MUST output ONLY valid JSON format. Do not include any other text, markdown formatting, or explanations.'
                },
                {
                    role: 'user',
                    content: `You MUST perform a simulated search of the latest top-tier conference papers (CVPR, ICCV, NeurIPS, ACL, ICASSP etc.) and SOTA methods.
          Provide a research landscape, exactly 1 baseline, and at least 3 distinct, specific, mature improvement modules for the topic: "${topic}". 
          
Format as a raw JSON object with this exact structure:
{
  "landscape": "string describing the problem and trends based on recent papers", 
  "baselines": [
    {
      "id": "string", 
      "name": "string", 
      "framework": "string", 
      "reference": "string (e.g., Author et al., CVPR 2023)"
    }
  ], 
  "modules": [
    {
      "id": "string", 
      "name": "string", 
      "category": "string", 
      "expected_effect": "string",
      "reference": "string (e.g., Author et al., ICCV 2023)"
    }
  ]
}

Respond ONLY with valid JSON. No explanations. No markdown code blocks.`
                }
            ];
            const result = await (0, llm_client_1.fetchWithRetryAndPrompt)('LiteratureScout', messages, 0.3);
            const content = result.choices[0].message.content.trim();
            console.log(`[LiteratureScout] RAW LLM CONTENT:\n${content}\n`);
            parsedResponse = (0, json_extractor_1.extractJson)(content);
            if (!parsedResponse) {
                throw new Error("Failed to extract JSON");
            }
            console.log(`[LiteratureScout] Successfully received and parsed LLM response.`);
        }
        catch (err) {
            console.error(`[LiteratureScout] Failed to fetch from LLM: ${err.message}.`);
            throw new Error(`[LiteratureScout] Failed to fetch from LLM: ${err.message}. Must be implemented realistically, no fallback mock data allowed.`);
        }
        if (!parsedResponse || typeof parsedResponse !== 'object') {
            console.error(`[LiteratureScout] Invalid extracted JSON:`, parsedResponse);
            throw new Error('[LiteratureScout] Failed to extract valid JSON from LLM response.');
        }
        // Write real generated landscape
        const landscapePath = path.join(litDir, 'topic_landscape.md');
        fs.writeFileSync(landscapePath, parsedResponse.landscape || `# Topic Landscape: ${topic}\n(Generated by LLM)`);
        // Write real generated baselines
        const baselinePool = parsedResponse.baselines || [];
        const baselinePath = path.join(litDir, 'baseline_pool.json');
        fs.writeFileSync(baselinePath, JSON.stringify(baselinePool, null, 2));
        // Write real generated modules
        const modulePool = parsedResponse.modules || [];
        const modulePath = path.join(litDir, 'module_pool.json');
        fs.writeFileSync(modulePath, JSON.stringify(modulePool, null, 2));
        console.log(`[LiteratureScout] Generated topic landscape and pools in ${litDir}`);
        return {
            landscapePath,
            baselinePath,
            modulePath,
            baselines: baselinePool,
            modules: modulePool
        };
    }
}
exports.LiteratureScout = LiteratureScout;
