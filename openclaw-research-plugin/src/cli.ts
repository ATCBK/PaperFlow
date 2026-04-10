#!/usr/bin/env node

import { Command } from 'commander';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { MainOrchestrator } from './orchestrator/main_orchestrator';
import { ConfigManager } from './config/config_manager';
import { DashboardServer } from './dashboard/server';

dotenv.config();

type PipelineContext = {
  projectId: string;
  topic?: string;
  datasetSource?: string;
  datasetName?: string;
  enableHitl?: boolean;
};

type StageResultMap = {
  literature?: any;
  compose?: any;
  plan?: any;
  execution?: any;
  analysis?: any;
  writing?: any;
  compile?: any;
  appendix?: any;
  bundle?: any;
};

function logHeader(title: string) {
  console.log(`\n=== ${title} ===`);
}

function printResult(result: unknown) {
  console.log(JSON.stringify(result, null, 2));
}

async function runStage(
  orchestrator: MainOrchestrator,
  stage: string,
  args: Record<string, unknown>,
  label: string
) {
  logHeader(label);
  const result = await orchestrator.dispatch(stage, {
    startDashboard: false,
    ...args,
  });
  printResult(result);
  return result;
}

async function runPipeline(context: PipelineContext) {
  const orchestrator = new MainOrchestrator();
  const stageResults: StageResultMap = {};

  await runStage(orchestrator, 'SETUP_ENV', {}, 'Setup Environment');
  await runStage(orchestrator, 'INIT', {
    projectId: context.projectId,
    topic: context.topic,
  }, 'Init Project');

  await runStage(orchestrator, 'INGEST_DATA', {
    projectId: context.projectId,
    sourcePath: context.datasetSource,
    datasetName: context.datasetName,
  }, 'Ingest Dataset');

  stageResults.literature = await runStage(orchestrator, 'LITERATURE', {
    projectId: context.projectId,
    topic: context.topic,
    enableHitl: context.enableHitl === true,
  }, 'Scan Literature');

  stageResults.compose = await runStage(orchestrator, 'COMPOSE_METHODS', {
    projectId: context.projectId,
    baselines: stageResults.literature.data.baselines,
    modules: stageResults.literature.data.modules,
    enableHitl: context.enableHitl === true,
  }, 'Compose Methods');

  stageResults.plan = await runStage(orchestrator, 'PLANNING', {
    projectId: context.projectId,
    methods: stageResults.literature.data.modules,
    baselines: stageResults.literature.data.baselines,
    enableHitl: context.enableHitl === true,
  }, 'Plan Experiments');

  stageResults.execution = await runStage(orchestrator, 'EXECUTION', {
    projectId: context.projectId,
    plan: stageResults.plan.plan,
  }, 'Run Experiments');

  stageResults.analysis = await runStage(orchestrator, 'ANALYZE', {
    projectId: context.projectId,
    results: stageResults.execution.results,
  }, 'Analyze Results');

  stageResults.writing = await runStage(orchestrator, 'WRITING', {
    projectId: context.projectId,
    results: stageResults.execution.results,
    literature: stageResults.literature.data,
    enableHitl: context.enableHitl === true,
  }, 'Write Paper');

  stageResults.compile = await runStage(orchestrator, 'COMPILE', {
    projectId: context.projectId,
    draftPath: stageResults.writing.draft.draft_path,
    literature: stageResults.literature.data,
  }, 'Compile Paper');

  stageResults.appendix = await runStage(orchestrator, 'APPENDIX', {
    projectId: context.projectId,
    results: stageResults.execution.results,
  }, 'Generate Appendix');

  stageResults.bundle = await runStage(orchestrator, 'BUNDLE', {
    projectId: context.projectId,
  }, 'Bundle Submission');

  return stageResults;
}

function addProjectOption(command: Command) {
  return command.argument('<projectId>', 'project identifier');
}

function addTopicOption(command: Command, required = false) {
  if (required) {
    return command.requiredOption('-t, --topic <topic>', 'research topic');
  }
  return command.option('-t, --topic <topic>', 'research topic');
}

function addHitlOption(command: Command) {
  return command.option('--hitl', 'enable human-in-the-loop review gates', false);
}

function addDatasetOptions(command: Command) {
  return command
    .option('--dataset-source <source>', 'dataset source path or keyword', 'coco8')
    .option('--dataset-name <name>', 'dataset display name', 'coco8');
}

async function runSingleStage(
  stage: string,
  args: Record<string, unknown>,
  label: string
) {
  const orchestrator = new MainOrchestrator();
  await runStage(orchestrator, stage, args, label);
}

function loadLiteratureArtifacts(projectId: string) {
  const config = ConfigManager.getInstance().get();
  const projectDir = path.join(config.project.workspace_dir, 'projects', projectId);
  const baselinePath = path.join(projectDir, 'literature', 'baseline_pool.json');
  const modulePath = path.join(projectDir, 'literature', 'module_pool.json');

  if (!fs.existsSync(baselinePath) || !fs.existsSync(modulePath)) {
    throw new Error(`Literature artifacts not found for project ${projectId}. Run the literature stage first.`);
  }

  return {
    baselines: JSON.parse(fs.readFileSync(baselinePath, 'utf8')),
    modules: JSON.parse(fs.readFileSync(modulePath, 'utf8')),
  };
}

async function main() {
  const program = new Command();

  program
    .name('paperflow')
    .description('PaperFlow CLI for running the automated research pipeline locally.')
    .version('0.1.0');

  addHitlOption(addDatasetOptions(addTopicOption(addProjectOption(
    program.command('pipeline').description('Run the full research pipeline for a project.')
  ), true))).action(async (projectId: string, options: {
    topic: string;
    datasetSource: string;
    datasetName: string;
    hitl: boolean;
  }) => {
    const results = await runPipeline({
      projectId,
      topic: options.topic,
      datasetSource: options.datasetSource,
      datasetName: options.datasetName,
      enableHitl: options.hitl,
    });

    logHeader('Pipeline Complete');
    printResult({
      projectId,
      paper: results.compile?.compile?.pdfPath ?? null,
      bundle: results.bundle?.data?.bundlePath ?? null,
    });
  });

  addTopicOption(addProjectOption(
    program.command('init').description('Initialize a new research project.')
  ), true).action(async (projectId: string, options: { topic: string }) => {
    await runSingleStage('INIT', { projectId, topic: options.topic }, 'Init Project');
  });

  addDatasetOptions(addProjectOption(
    program.command('ingest').description('Ingest a dataset into an existing project.')
  )).action(async (projectId: string, options: { datasetSource: string; datasetName: string }) => {
    await runSingleStage('INGEST_DATA', {
      projectId,
      sourcePath: options.datasetSource,
      datasetName: options.datasetName,
    }, 'Ingest Dataset');
  });

  addHitlOption(addTopicOption(addProjectOption(
    program.command('literature').description('Generate the literature landscape for a project.')
  ), true)).action(async (projectId: string, options: { topic: string; hitl: boolean }) => {
    await runSingleStage('LITERATURE', {
      projectId,
      topic: options.topic,
      enableHitl: options.hitl,
    }, 'Scan Literature');
  });

  addHitlOption(addProjectOption(
    program.command('compose').description('Compose method candidates from saved literature artifacts.')
  )).action(async (projectId: string, options: { hitl: boolean }) => {
    const literature = loadLiteratureArtifacts(projectId);
    await runSingleStage('COMPOSE_METHODS', {
      projectId,
      baselines: literature.baselines,
      modules: literature.modules,
      enableHitl: options.hitl,
    }, 'Compose Methods');
  });

  addHitlOption(addProjectOption(
    program.command('plan').description('Generate the experiment plan for a project.')
  )).action(async (projectId: string, options: { hitl: boolean }) => {
    await runSingleStage('PLANNING', {
      projectId,
      enableHitl: options.hitl,
    }, 'Plan Experiments');
  });

  addProjectOption(
    program.command('run').description('Run experiments for a project using its saved plan.')
  ).action(async (projectId: string) => {
    await runSingleStage('EXECUTION', { projectId }, 'Run Experiments');
  });

  addProjectOption(
    program.command('analyze').description('Analyze experiment outputs for a project.')
  ).action(async (projectId: string) => {
    await runSingleStage('ANALYZE', { projectId }, 'Analyze Results');
  });

  addHitlOption(addProjectOption(
    program.command('write').description('Generate the paper draft for a project.')
  )).action(async (projectId: string, options: { hitl: boolean }) => {
    await runSingleStage('WRITING', {
      projectId,
      enableHitl: options.hitl,
    }, 'Write Paper');
  });

  addProjectOption(
    program.command('compile').description('Compile the paper draft into PDF.')
  ).action(async (projectId: string) => {
    await runSingleStage('COMPILE', { projectId }, 'Compile Paper');
  });

  addProjectOption(
    program.command('appendix').description('Generate the appendix from experiment results.')
  ).action(async (projectId: string) => {
    await runSingleStage('APPENDIX', { projectId }, 'Generate Appendix');
  });

  addProjectOption(
    program.command('bundle').description('Bundle final artifacts for submission.')
  ).action(async (projectId: string) => {
    await runSingleStage('BUNDLE', { projectId }, 'Bundle Submission');
  });

  program
    .command('dashboard')
    .description('Start the local dashboard server and keep it running.')
    .action(async () => {
      const server = new DashboardServer();
      server.start();
      console.log('Press Ctrl+C to stop the dashboard server.');
      await new Promise<void>((resolve) => {
        process.on('SIGINT', () => {
          server.stop();
          resolve();
        });
      });
    });

  await program.parseAsync(process.argv);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`PaperFlow failed: ${message}`);
  if (error instanceof Error && error.stack) {
    console.error(error.stack);
  }
  process.exitCode = 1;
});
