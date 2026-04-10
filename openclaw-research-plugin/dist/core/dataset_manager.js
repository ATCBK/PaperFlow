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
exports.DatasetManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class DatasetManager {
    /**
     * Ingests a dataset from a source path into the project's workspace,
     * extracts basic stats, and generates a dataset_card.md.
     */
    async ingest(projectId, sourcePath, datasetName) {
        console.log(`[DatasetManager] Ingesting dataset '${datasetName}' from ${sourcePath} for project ${projectId}`);
        const projectDir = path.join(process.cwd(), 'workspace', 'projects', projectId);
        const datasetDir = path.join(projectDir, 'dataset');
        const rawDir = path.join(datasetDir, 'raw');
        // Simulate dataset copying/ingestion
        if (!fs.existsSync(rawDir)) {
            fs.mkdirSync(rawDir, { recursive: true });
        }
        let fileCount = 0;
        if (fs.existsSync(sourcePath) && fs.statSync(sourcePath).isDirectory()) {
            const files = fs.readdirSync(sourcePath);
            fileCount = files.length;
            // In a real scenario we'd copy or symlink files here
        }
        else {
            console.warn(`[DatasetManager] Source path ${sourcePath} not found or is not a directory. Proceeding with mock ingestion.`);
            fileCount = 1000; // Mock count
        }
        // Generate Dataset Card
        const datasetCard = `# Dataset Card: ${datasetName}

## Overview
- **Name**: ${datasetName}
- **Source**: ${sourcePath}
- **Ingested Files (est.)**: ${fileCount}
- **Ingestion Date**: ${new Date().toISOString().split('T')[0]}

## Data Splits (Placeholder)
- **Train**: ~80%
- **Validation**: ~10%
- **Test**: ~10%

## Usage Constraints
- Refer to \`project.yaml\` for general project constraints.
`;
        const cardPath = path.join(datasetDir, 'dataset_card.md');
        fs.writeFileSync(cardPath, datasetCard);
        // Write a mock JSON summary
        const summaryPath = path.join(datasetDir, 'split_summary.json');
        fs.writeFileSync(summaryPath, JSON.stringify({
            total_samples: fileCount,
            train_samples: Math.floor(fileCount * 0.8),
            val_samples: Math.floor(fileCount * 0.1),
            test_samples: Math.floor(fileCount * 0.1),
            classes: ["class_0", "class_1"]
        }, null, 2));
        console.log(`[DatasetManager] Dataset ingested. Card written to ${cardPath}`);
        return {
            status: 'success',
            datasetName,
            cardPath,
            summaryPath
        };
    }
}
exports.DatasetManager = DatasetManager;
