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
exports.fetchWithRetryAndPrompt = fetchWithRetryAndPrompt;
const config_manager_1 = require("../config/config_manager");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function fetchWithRetryAndPrompt(promptContext, messages, temperature = 0.7) {
    const config = config_manager_1.ConfigManager.getInstance().get();
    const maxRetries = 3;
    let attempt = 0;
    // Try to get API key from multiple sources
    let apiKey = process.env.OPENCLAW_API_KEY || process.env.OPENAI_API_KEY || '';
    // If not found, try to read from .env file
    if (!apiKey) {
        try {
            const envPath = path.join(process.cwd(), '.env');
            if (fs.existsSync(envPath)) {
                const envContent = fs.readFileSync(envPath, 'utf-8');
                const match = envContent.match(/OPENCLAW_API_KEY=(.+)/);
                if (match) {
                    apiKey = match[1].trim();
                    console.log('[LLM Client] API key loaded from .env file');
                }
            }
        }
        catch (e) {
            console.warn('[LLM Client] Failed to read .env file');
        }
    }
    if (!apiKey) {
        throw new Error('No API key found in environment variables or .env file');
    }
    while (attempt < maxRetries) {
        try {
            const response = await fetch(config.llm.api_url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: config.llm.model_path,
                    messages,
                    temperature
                })
            });
            if (response.status === 401) {
                const errorData = await response.text();
                console.error(`\n[LLM Client] API Error 401 Unauthorized: ${errorData}`);
                console.log(`[LLM Client] It seems your API key is invalid or expired.`);
                // Wait briefly so we don't spam requests if no terminal available
                await new Promise(r => setTimeout(r, 5000));
                throw new Error('401 Unauthorized: Invalid API Key');
            }
            if (response.status === 429) {
                const waitTime = Math.pow(2, attempt) * 2000; // Exponential backoff: 2s, 4s, 8s
                console.warn(`\n[LLM Client] 429 Too Many Requests. Retrying in ${waitTime / 1000}s...`);
                await new Promise(r => setTimeout(r, waitTime));
                attempt++;
                continue;
            }
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        }
        catch (err) {
            if (err.message.includes('User aborted'))
                throw err;
            console.warn(`[LLM Client] Network error: ${err.message}. Retrying...`);
            attempt++;
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    throw new Error(`[LLM Client] Failed to fetch after ${maxRetries} attempts.`);
}
