# PaperFlow / OpenClaw Research Plugin

[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/xsuper/openclaw-research-plugin)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-18%2B-brightgreen.svg)](https://nodejs.org/)
[![OpenClaw](https://img.shields.io/badge/openclaw-%3E%3D2026.4.0-purple.svg)](https://openclaw.ai)

> **自动化计算机科学研究与论文生成流水线**

一个面向计算机视觉论文的全自动化项目，支持从课题构思到 LaTeX 论文生成的完整流程。可作为 OpenClaw 插件或独立 CLI 工具使用。

---

## 核心特性

- **全流程自动化** — 从环境准备到投稿打包的 12 个阶段
- **智能文献调研** — 自动扫描顶会论文，构建基线池与模块池
- **实验编排与执行** — 组合式消融实验设计与自动运行
- **自迭代优化** — 内置 Self-Critic 代理，自动评审与改进
- **人机协作 (HITL)** — 可选的人工审批环节，关键决策点可控
- **LaTeX 论文生成** — 自动生成结构化论文草稿并编译 PDF
- **双模式运行** — 插件模式与 CLI 模式共用核心编排器

---

## 流水线架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           PaperFlow Pipeline                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  SETUP_ENV ──► INIT ──► INGEST_DATA ──► LITERATURE ──► COMPOSE_METHODS │
│                                                                         │
│                              ▼                                          │
│                                                                         │
│  PLANNING ──► EXECUTION ──► ANALYZE ──► WRITING ──► COMPILE            │
│                                                                         │
│                              ▼                                          │
│                                                                         │
│                APPENDIX ──► BUNDLE ──► 投稿材料打包                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 阶段说明

| 阶段 | 功能 | 输出产物 |
|------|------|----------|
| `SETUP_ENV` | 环境准备与依赖安装 | 环境就绪状态 |
| `INIT` | 项目初始化与训练脚本生成 | `project.yaml`, `src/train.py` |
| `INGEST_DATA` | 数据集导入与格式分析 | `dataset/` 目录 |
| `LITERATURE` | 文献扫描与基线/模块池生成 | `baseline_pool.json`, `module_pool.json` |
| `COMPOSE_METHODS` | 方案组合与候选方法生成 | `method_options.json` |
| `PLANNING` | 实验矩阵设计 | `experiments/plan.json` |
| `EXECUTION` | 实验执行与指标采集 | `experiments/runs/` |
| `ANALYZE` | 结果分析与可视化 | `analysis/` 图表与报告 |
| `WRITING` | 论文草稿生成 | `paper/sections/*.tex` |
| `COMPILE` | LaTeX 编译 | `paper/main.pdf` |
| `APPENDIX` | 附录材料生成 | `paper/appendix.tex` |
| `BUNDLE` | 投稿材料打包 | `delivery/submission.zip` |

---

## 快速开始

### 环境要求

- **Node.js** 18+
- **npm** 或 **yarn**
- **Python** 3.8+ (实验执行与绘图)
- **LaTeX** 发行版 (论文编译，如 TeX Live)

### 安装

```bash
# 克隆仓库
git clone https://github.com/xsuper/openclaw-research-plugin.git
cd openclaw-research-plugin

# 安装依赖
npm install

# 构建
npm run build
```

### 配置

1. 复制并编辑配置文件：

```bash
cp config.yaml.example config.yaml
```

2. 关键配置项：

```yaml
# LLM 配置
llm:
  api_url: "https://api.openai.com/v1"
  model_name: "gpt-4"

# VLM 配置 (视觉语言模型)
vlm:
  api_url: "https://api.openai.com/v1"
  model_name: "gpt-4-vision-preview"

# 项目工作目录
project:
  workspace_dir: "./workspace"

# 实验策略
experiment_policy:
  min_accuracy: 0.85
  max_gpu_hours: 24
```

3. 环境变量 (`.env` 文件)：

```bash
OPENAI_API_KEY=your-api-key-here
# 或
OPENCLAW_API_KEY=your-openclaw-key
```

### 一键运行

```bash
# 完整流水线
npm run cli -- pipeline demo-yolo \
  --topic "Improve YOLOv8 for real-time object detection" \
  --dataset-source coco8 \
  --dataset-name coco8

# 开启人工审批环节
npm run cli -- pipeline demo-yolo \
  --topic "Your research topic" \
  --hitl
```

---

## CLI 命令参考

### 全局选项

```bash
npm run cli -- --help
```

### 流水线命令

```bash
# 一键全流程
npm run cli -- pipeline <projectId> --topic "课题描述" [options]

# 选项:
#   --dataset-source   数据集来源 (默认: coco8)
#   --dataset-name     数据集名称 (默认: coco8)
#   --hitl             开启人工审批环节
```

### 分阶段命令

```bash
# 初始化项目
npm run cli -- init <projectId> --topic "课题描述"

# 导入数据集
npm run cli -- ingest <projectId> --dataset-source coco8 --dataset-name coco8

# 文献扫描
npm run cli -- literature <projectId> --topic "课题描述"

# 方案组合
npm run cli -- compose <projectId>

# 实验规划
npm run cli -- plan <projectId>

# 执行实验
npm run cli -- run <projectId>

# 结果分析
npm run cli -- analyze <projectId>

# 论文撰写
npm run cli -- write <projectId>

# LaTeX 编译
npm run cli -- compile <projectId>

# 附录生成
npm run cli -- appendix <projectId>

# 投稿打包
npm run cli -- bundle <projectId>
```

### Dashboard

```bash
# 启动监控面板
npm run cli -- dashboard

# 访问地址: http://localhost:8080
```

---

## OpenClaw 插件模式

### 插件元信息

```json
{
  "id": "openclaw-research-plugin",
  "name": "Automated Research & Paper Writer",
  "version": "0.1.0",
  "openclawVersion": ">=2026.4.0"
}
```

### 注册的工具

| 工具名 | 功能描述 |
|--------|----------|
| `setup_environment` | 环境准备 |
| `init_project` | 项目初始化 |
| `ingest_dataset` | 数据集导入 |
| `scan_literature` | 文献扫描 |
| `compose_methods` | 方案组合 |
| `plan_experiments` | 实验规划 |
| `run_experiments` | 实验执行 |
| `analyze_results` | 结果分析 |
| `write_paper` | 论文撰写 |
| `compile_paper` | 论文编译 |
| `generate_appendix` | 附录生成 |
| `bundle_submission` | 投稿打包 |
| `execute_bash` | 执行 Shell 命令 |
| `start_research_pipeline` | 一键启动完整流水线 |

### 插件 vs CLI

| 特性 | 插件模式 | CLI 模式 |
|------|----------|----------|
| Dashboard | 自动启动 | 手动启动 |
| 入口 | OpenClaw 宿主调用 | 命令行直接执行 |
| 核心编排器 | 共用 `MainOrchestrator` | 共用 `MainOrchestrator` |

---

## 产物目录结构

```
<workspace_dir>/projects/<projectId>/
├── project.yaml              # 项目元信息
├── src/
│   └── train.py              # 动态生成的训练脚本
├── dataset/
│   ├── datacard.yaml         # 数据集卡片
│   └── split_summary.json    # 划分摘要
├── literature/
│   ├── baseline_pool.json    # 基线方法池
│   ├── module_pool.json      # 模块池
│   └── landscape.md          # 领域综述
├── methods/
│   └── method_options.json   # 候选方法
├── experiments/
│   ├── plan.json             # 实验计划
│   └── runs/                 # 实验运行结果
│       └── run_*/
│           ├── metrics.json
│           └── logs/
├── analysis/
│   ├── figures/              # 可视化图表
│   ├── tables/               # LaTeX 表格
│   └── report.md             # 分析报告
├── paper/
│   ├── main.tex              # 主文档
│   ├── main.pdf              # 编译产物
│   ├── sections/             # 各章节
│   │   ├── 01_abstract.tex
│   │   ├── 02_intro.tex
│   │   ├── 03_method.tex
│   │   ├── 04_experiments.tex
│   │   └── 05_conclusion.tex
│   └── references.bib        # 参考文献
├── delivery/
│   └── submission.zip        # 投稿压缩包
└── logs/
    └── agent_interactions.log # 多 Agent 交互日志
```

---

## 核心组件

### 编排器层 (`src/orchestrator/`)

- **MainOrchestrator** — 主编排器，调度各阶段执行
- **StateMachine** — 状态机，管理流程状态转换

### 核心模块 (`src/core/`)

| 模块 | 职责 |
|------|------|
| `ProjectInitializer` | 项目初始化与训练脚本生成 |
| `DatasetManager` | 数据集导入与格式分析 |
| `LiteratureScout` | 文献扫描与基线/模块池构建 |
| `MethodComposer` | 方案组合与候选方法生成 |
| `ExperimentPlanner` | 实验矩阵设计 |
| `ExperimentRunner` | 实验执行与指标采集 |
| `ExperimentTroubleshooter` | 实验故障诊断与自动修复 |
| `ResultAnalyst` | 结果分析与可视化 |
| `WritingOrchestrator` | 论文撰写编排 |
| `SelfCriticAgent` | 自评审代理 |
| `MemoryManager` | 跨阶段记忆管理 |
| `VisualAnalysisAgent` | 可视化分析代理 |
| `LatexCompiler` | LaTeX 编译 |
| `CitationManager` | 引用管理 |
| `AppendixSelector` | 附录材料选择 |
| `SubmissionBundler` | 投稿材料打包 |
| `ApprovalGate` | 人工审批关卡 |
| `ArxivRetriever` | arXiv 论文检索 |

---

## 开发指南

### 常用脚本

```bash
npm run build    # 编译 TypeScript
npm run watch    # 监听模式编译
npm run test     # 运行测试
npm run lint     # 代码检查
npm run start    # 启动插件入口
npm run cli      # CLI 入口
```

### 开发流程

1. 修改代码后执行 `npm run build`
2. 使用单阶段命令快速验证
3. 完整流水线验证

### 代码结构

```
src/
├── cli.ts                    # CLI 入口
├── index.ts                  # 插件入口
├── core/                     # 核心业务模块
├── orchestrator/             # 编排器
├── config/                   # 配置管理
├── dashboard/                # Web 监控面板
├── plugin/                   # 插件注册
├── types/                    # TypeScript 类型定义
└── utils/                    # 工具函数
```

---

## 常见问题

### `next: not found`

这是前端子项目的问题，与本插件无关。请在对应前端目录单独安装依赖。

### 阶段命令报缺少前置产物

请按顺序执行前置阶段：
- `compose` 依赖 `literature`
- `plan`/`run`/`analyze`/`write` 依赖前序产物

### 命令执行耗时较长

`INIT`、`LITERATURE`、`WRITING` 阶段会调用 LLM，网络和模型响应时间直接影响时长。

### LaTeX 编译失败

1. 检查系统是否安装 TeX 发行版
2. 查看编译日志：`build/main.log`
3. 检查主文档：`paper/main.tex`

### 环境变量未生效

确保 `.env` 文件位于项目根目录，且格式正确：

```bash
OPENAI_API_KEY=sk-xxx  # 不要加引号
```

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

---

## 许可证

[MIT License](LICENSE)

---

## 致谢

本项目基于以下技术构建：

- [OpenClaw](https://openclaw.ai) — AI Agent 框架
- [OpenAI API](https://openai.com) — LLM 服务
- [arXiv](https://arxiv.org) — 学术论文预印本平台

---

<p align="center">
  <b>PaperFlow</b> — 让科研更高效
</p>
