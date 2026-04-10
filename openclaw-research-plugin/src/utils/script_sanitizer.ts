import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { execSync } from 'child_process';

function stripCodeFences(text: string): string {
  return text
    .replace(/^```(?:python|py|json)?\s*/i, '')
    .replace(/```$/g, '')
    .trim();
}

function decodeEscapedNewlinesIfNeeded(text: string): string {
  const realNewlines = (text.match(/\n/g) || []).length;
  const escapedNewlines = (text.match(/\\n/g) || []).length;
  if (escapedNewlines > realNewlines * 2) {
    return text
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '  ')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  return text;
}

function trimLeadingNarration(text: string): string {
  const lines = text.split('\n');
  const firstCodeLine = lines.findIndex((line) =>
    /^(#!|#|from\s+\w+|import\s+\w+|def\s+\w+|class\s+\w+|if __name__ ==|try:|"""|'''|[A-Za-z_][A-Za-z0-9_]*\s*=)/.test(
      line.trim()
    )
  );
  if (firstCodeLine > 0) {
    return lines.slice(firstCodeLine).join('\n').trim();
  }
  return text.trim();
}

export function sanitizePythonScript(raw: string): string {
  let out = raw.trim();
  out = stripCodeFences(out);
  out = decodeEscapedNewlinesIfNeeded(out);
  out = trimLeadingNarration(out);
  return out.trim();
}

export function isPythonSyntaxValid(code: string): boolean {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paperflow-pycheck-'));
  const tmpFile = path.join(tmpDir, 'check.py');
  try {
    fs.writeFileSync(tmpFile, code, 'utf8');
    execSync(`python -m py_compile "${tmpFile}"`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup issues
    }
  }
}

