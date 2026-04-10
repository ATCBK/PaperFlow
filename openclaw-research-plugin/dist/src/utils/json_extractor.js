"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractJson = extractJson;
exports.validateWithSchema = validateWithSchema;
function extractJson(content) {
    try {
        return JSON.parse(content);
    }
    catch (e) {
        // Try to strip out common LLM markdown formatting
        let cleanContent = content.replace(/```json/gi, '').replace(/```/g, '').trim();
        try {
            return JSON.parse(cleanContent);
        }
        catch (e2) {
            // Continue to bracket extraction
        }
        const start = cleanContent.indexOf('{');
        const end = cleanContent.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
            try {
                const jsonStr = cleanContent.substring(start, end + 1)
                    // LLMs sometimes generate unescaped newlines in JSON strings
                    .replace(/\n/g, '\\n')
                    .replace(/\r/g, '\\r')
                    .replace(/\t/g, '\\t');
                return JSON.parse(jsonStr);
            }
            catch (innerE) {
                try {
                    return JSON.parse(cleanContent.substring(start, end + 1));
                }
                catch (e3) {
                    // Continue
                }
            }
        }
        // Try array
        const arrStart = cleanContent.indexOf('[');
        const arrEnd = cleanContent.lastIndexOf(']');
        if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
            try {
                return JSON.parse(cleanContent.substring(arrStart, arrEnd + 1));
            }
            catch (innerE) {
                // Fall through
            }
        }
        // Final fallback: try to fix missing quotes around keys or trailing commas
        try {
            const fixedContent = cleanContent
                .replace(/,\s*([\]}])/g, '$1') // trailing commas
                .substring(start, end + 1);
            return JSON.parse(fixedContent);
        }
        catch (e4) {
            console.error('[json_extractor] Failed to parse JSON. Raw content:', content);
            return null;
        }
    }
}
function validateWithSchema(data, schema, context = 'JSON Validation') {
    const result = schema.safeParse(data);
    if (!result.success) {
        const errorMessages = result.error.errors.map((err) => `${err.path.join('.')}: ${err.message}`).join(', ');
        throw new Error(`[${context}] Schema validation failed: ${errorMessages}`);
    }
    return result.data;
}
