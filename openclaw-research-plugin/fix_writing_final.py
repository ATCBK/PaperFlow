with open('/home/xsuper/xueshu/openclaw-research-plugin/src/core/writing_orchestrator.ts', 'r') as f:
    lines = f.readlines()

# The file contains duplicated lines. Let's find the first occurrence of "// Write sections" and keep everything up to there.
# Then append the correct ending.

new_lines = []
found_first_write = False
for line in lines:
    if "// Write sections" in line:
        if not found_first_write:
            found_first_write = True
        else:
            break
    new_lines.append(line)

# Let's just find the exact block and replace the end of the draft function.
