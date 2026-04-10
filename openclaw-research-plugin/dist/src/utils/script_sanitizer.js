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
exports.sanitizePythonScript = sanitizePythonScript;
exports.isPythonSyntaxValid = isPythonSyntaxValid;
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
function stripCodeFences(text) {
    return text
        .replace(/^```(?:python|py|json)?\s*/i, '')
        .replace(/```$/g, '')
        .trim();
}
function decodeEscapedNewlinesIfNeeded(text) {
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
function trimLeadingNarration(text) {
    const lines = text.split('\n');
    const firstCodeLine = lines.findIndex((line) => /^(#!|#|from\s+\w+|import\s+\w+|def\s+\w+|class\s+\w+|if __name__ ==|try:|"""|'''|[A-Za-z_][A-Za-z0-9_]*\s*=)/.test(line.trim()));
    if (firstCodeLine > 0) {
        return lines.slice(firstCodeLine).join('\n').trim();
    }
    return text.trim();
}
function sanitizePythonScript(raw) {
    let out = raw.trim();
    out = stripCodeFences(out);
    out = decodeEscapedNewlinesIfNeeded(out);
    out = trimLeadingNarration(out);
    return out.trim();
}
function isPythonSyntaxValid(code) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paperflow-pycheck-'));
    const tmpFile = path.join(tmpDir, 'check.py');
    try {
        fs.writeFileSync(tmpFile, code, 'utf8');
        (0, child_process_1.execSync)(`python -m py_compile "${tmpFile}"`, { stdio: 'pipe' });
        return true;
    }
    catch {
        return false;
    }
    finally {
        try {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
        catch {
            // ignore cleanup issues
        }
    }
}
