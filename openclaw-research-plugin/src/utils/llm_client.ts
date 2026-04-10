import { ConfigManager } from '../config/config_manager';
import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

export async function fetchWithRetryAndPrompt(
  promptContext: string,
  messages: any[],
  temperature: number = 0.7
): Promise<any> {
  const config = ConfigManager.getInstance().get();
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
    } catch (e) {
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
        console.warn(`\n[LLM Client] 429 Too Many Requests. Retrying in ${waitTime/1000}s...`);
        await new Promise(r => setTimeout(r, waitTime));
        attempt++;
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (err: any) {
      if (err.message.includes('User aborted')) throw err;
      console.warn(`[LLM Client] Network error: ${err.message}. Retrying...`);
      attempt++;
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  throw new Error(`[LLM Client] Failed to fetch after ${maxRetries} attempts.`);
}
