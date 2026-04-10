import re
with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'r') as f:
    content = f.read()

# find the stray block and move it
pattern = r"    return \{\n      draft_path: mainTexPath,\n      message: \"Draft generated successfully with real LLM content and multi-file LaTeX structure.\"\n    \};\n  \}\n\}\n"
parts = content.split(pattern)
if len(parts) > 1:
    fixed_content = parts[0] + parts[1] + pattern
    with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'w') as f:
        f.write(fixed_content)
