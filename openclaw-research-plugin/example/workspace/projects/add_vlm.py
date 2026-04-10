import re

file_path = '/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts'
with open(file_path, 'r') as f:
    content = f.read()

vlm_func = """
  private async fetchVLM(imagePath: string, prompt: string): Promise<string> {
    if (!fs.existsSync(imagePath)) return "";
    try {
      const base64Img = fs.readFileSync(imagePath).toString('base64');
      const ext = path.extname(imagePath).replace('.', '');
      const messages = [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: `data:image/${ext};base64,${base64Img}` } }
          ]
        }
      ];
      
      const response = await fetch(this.config.vlm.api_url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENCLAW_API_KEY || process.env.OPENAI_API_KEY || ''}`
        },
        body: JSON.stringify({
          model: this.config.vlm.model_name,
          messages,
          temperature: 0.2
        })
      });
      if (response.ok) {
        const data = await response.json();
        return data.choices[0].message.content;
      }
    } catch(e) {
      console.error("[WritingOrchestrator] VLM fetch failed:", e);
    }
    return "";
  }
"""

if "fetchVLM" not in content:
    # insert inside the class
    content = content.replace("export class WritingOrchestrator {", "export class WritingOrchestrator {" + vlm_func)

# Now, before generating the LLM sections, let's call the VLM
vlm_call = """
    // Call VLM for analysis
    const figuresDir = path.join(paperDir, 'figures');
    let vlmAnalysis = "";
    if (fs.existsSync(path.join(figuresDir, 'detection_example.png'))) {
        console.log(`[WritingOrchestrator] Calling VLM for detection_example.png...`);
        const analysis = await this.fetchVLM(path.join(figuresDir, 'detection_example.png'), "Analyze this object detection example image. Describe what objects are detected and the bounding boxes.");
        vlmAnalysis += "\\n\\nDetection Image Analysis: " + analysis;
    }
    if (fs.existsSync(path.join(figuresDir, 'attention_heatmap.png'))) {
        console.log(`[WritingOrchestrator] Calling VLM for attention_heatmap.png...`);
        const analysis = await this.fetchVLM(path.join(figuresDir, 'attention_heatmap.png'), "Analyze this attention heatmap image. Explain what regions the model is focusing on.");
        vlmAnalysis += "\\n\\nAttention Heatmap Analysis: " + analysis;
    }
    
    // Inject VLM analysis into results summary
    resultsSummary += "\\n\\n" + vlmAnalysis;
"""

if "// Call VLM for analysis" not in content:
    content = content.replace("const peakAcc =", vlm_call + "\n    const peakAcc =")

with open(file_path, 'w') as f:
    f.write(content)
