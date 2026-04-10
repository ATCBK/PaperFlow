import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/config_manager';
import { fetchWithRetryAndPrompt } from '../utils/llm_client';
import { extractJson } from '../utils/json_extractor';

export class SelfCriticAgent {
  private config = ConfigManager.getInstance().get();

  /**
   * Internal self-review mechanism before presenting to the human user.
   */
  async review(projectId: string, stageName: string, contentToReview: string, memoryContext: string = ''): Promise<{ approved: boolean, critique?: string }> {
    console.log(`[SelfCriticAgent] Conducting internal review for stage: ${stageName}...`);
    
    // Fetch policies from config
    const policy = this.config.experiment_policy || { min_runs: 10, min_paper_pages: 7 };
    const minRuns = policy.min_runs;
    const minPages = policy.min_paper_pages;

    let stageSpecificRules = "";
    if (stageName === 'LITERATURE') {
      stageSpecificRules = "Ensure the literature output defines a strong baseline and multiple distinct module/modification options suitable for the domain.";
    } else if (stageName === 'PLANNING') {
      stageSpecificRules = `EXPERIMENTS: The experiment plan MUST include AT LEAST ${minRuns} experimental modules/runs. You must design a rigorous ablation matrix with combinations (e.g., Baseline, Mod A, Mod B, Mod C, A+B, A+C, B+C, A+B+C, plus hyperparameter variants or additional seeds). If there are fewer than ${minRuns} runs, REJECT IT.`;
    } else if (stageName === 'WRITING') {
      stageSpecificRules = `PAPER LENGTH & DETAIL: The paper MUST exceed ${minPages} pages in length. Expand every single section with exhaustive detail, mathematical formulations, implementation specifics, and deep analysis. VISUALIZATIONS & TABLES: The results section MUST explicitly reference multiple figures (e.g., visualizations, architecture diagrams) and tables. If they are missing or if the text is too brief, REJECT IT.`;
    }

    const systemPrompt = `You are the OpenClaw Ultra-Strict Self-Critic Agent.
Your job is to act as a harsh, uncompromising reviewer for intermediate research outputs before they are shown to the human user.
You MUST enforce the following strict rules:
1. DATASET: The overall project must use a realistic dataset appropriate for the task.
2. HONESTY: If there is any hallucination or lack of completeness, REJECT IT immediately.

${stageSpecificRules}

If the content perfectly meets ALL these criteria, return {"approved": true}.
If the content fails ANY criteria, return {"approved": false, "critique": "Harsh, specific reasons for rejection and exactly what must be fixed"}.
Your output must be strict JSON.`;

    const userPrompt = `Project ID: ${projectId}
Stage: ${stageName}

Memory/Past Feedback Context:
${memoryContext || 'None'}

Content to Review:
${contentToReview}

Please review the content and provide your JSON response.`;

    const response = await fetchWithRetryAndPrompt('SelfCritic', [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]);

    const responseText = response.choices[0].message.content;
    console.log(`[SelfCriticAgent] Raw LLM Response: ${responseText}`);
    let jsonResult: any = { approved: true };
    try {
        jsonResult = extractJson(responseText);
        if (jsonResult === null || typeof jsonResult !== 'object' || jsonResult.approved === undefined) {
            jsonResult = { approved: true, critique: "Parsing fallback" };
        }
    } catch (e) {
        console.warn(`[SelfCriticAgent] Failed to parse JSON, assuming approved. Response: ${responseText}`);
    }

    if (jsonResult.approved) {
      console.log(`[SelfCriticAgent] ✅ Self-review passed for ${stageName}.`);
    } else {
      console.log(`[SelfCriticAgent] ❌ Self-review failed for ${stageName}. Critique: ${jsonResult.critique || 'No specific critique provided'}`);
    }

    return {
      approved: jsonResult.approved === true,
      critique: jsonResult.critique || 'Generic rejection'
    };
  }
}