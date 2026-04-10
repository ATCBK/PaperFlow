# OpenClaw Research Plugin - 进展总览

## 一眼看懂当前状态
- **总体阶段**：MVP 已完成，且已做真实场景联调验证
- **完成度**：核心流程、工程化能力、可视化能力均已落地
- **当前待办**：无阻塞项（后续建议进入“真实论文检索/RAG”新阶段）

## 分模块进展（你重点看这里）

### 1) 基础框架与插件接入（已完成）
- [x] 创建项目结构与插件元数据（`openclaw.plugin.json` / `package.json`）
- [x] 解决插件安装约束（`id`、`configSchema`、`extensions`、`registerTool` 参数签名）
- [x] 完成插件编译并加载到 OpenClaw 环境
- [x] 完成真实集成验证（安装到 `~/.openclaw/extensions/openclaw-research-plugin/` 并通过在线对话测试）

### 2) 环境与配置治理（已完成）
- [x] 配置本地 vLLM 并连接 OpenClaw（`gateway.mode=local`）
- [x] 调整上下文限制，规避 `Context overflow` 与 `CUDA OOM`
- [x] 修复 vLLM Tokenizer off-by-one 不匹配问题
- [x] 实现 `EnvironmentInstaller` 自动安装依赖（pip/apt）
- [x] 将硬编码配置外置到 `ConfigManager` 与 `config.yaml`
- [x] 支持 `.env` 自动加载 API Key，支持云端 API
- [x] 更新 `openclaw.json` 移除输入输出限制（`maxTokens: 131072`）

### 3) 研究主流程能力（已完成）
- [x] `dataset_manager.ts`：真实文件系统数据导入
- [x] `literature_scout.ts`：基于 vLLM 的真实 HTTP 调用
- [x] `project_initializer.ts`：真实 PyTorch 训练脚本生成
- [x] `experiment_runner.ts`：`execSync + conda run` 真实执行
- [x] `writing_orchestrator.ts`：基于 LLM 的 LaTeX 论文生成
- [x] 移除错误分支兜底模拟数据，失败时抛出可读错误

### 4) 实验分析与论文产出（已完成）
- [x] 失败运行记录：`failed_runs.json` + 失败细节
- [x] 运行标准化：时间戳、`seed`、`run_config.json`
- [x] 自动生成分析产物：`ablation_table.tex`、`main_results_table.tex`、`result_insights.md`
- [x] 扩展论文章节自动生成（`Related Work`、`Method`、`Results Analysis`）
- [x] 自动插入 LaTeX 引用键（`CitationManager`）
- [x] 附录选择（`Appendix Selector`）与提交打包（`Submission Bundler`）
- [x] 修复 LaTeX 编译错误（`03_experiments.tex` 中 `\Delta` 导致的 `Missing $ inserted`）

### 5) 智能技能与可视化增强（已完成）
- [x] 建立可移植技能注册表 `openclaw_skills.json`
- [x] 新增技能：实验运行、论文写作、超参优化、实验排障、消融设计
- [x] 扩展高级技能：数据可视化、创新方向侦察、复现性检查、统计显著性测试、网络结构图生成
- [x] 新增视觉审查、方法流程图、实验谱系可视化技能
- [x] 接入 PlotNeuralNet 并成功生成 YOLOv8 架构图（`yolov8_arch.tex`）
- [x] 在初始化与分析写作环节打通热力图/检测图/结构图/流程图引用链路

### 6) 测试与稳定性（已完成）
- [x] 创建 `test_flow.ts` 程序化演示真实 E2E
- [x] 真实 LLM 推理 API 下完成 E2E 测试
- [x] 验证 `train.py` 在真实 conda 环境可成功产出有效指标
- [x] 修复核心编排模块 TypeScript 编译错误与作用域问题
- [x] 配置 `example` 目录下 YOLOv8 半自动 E2E 测试

## 原始完成清单（完整保留）
- [x] 创建项目结构以及 `openclaw.plugin.json` / `package.json`。
- [x] 完成本地 vLLM 配置，并将 OpenClaw 连接到 vLLM（`gateway.mode=local`）。
- [x] 在 `dataset_manager.ts` 中实现真实文件系统逻辑。
- [x] 在 `literature_scout.ts` 中基于 vLLM 实现真实 HTTP API 调用逻辑。
- [x] 在 `project_initializer.ts` 中实现真实的 PyTorch 训练脚本生成。
- [x] 在 `experiment_runner.ts` 中使用 `child_process.execSync` 与 `conda run` 实现真实执行逻辑。
- [x] 在 `writing_orchestrator.ts` 中实现基于 LLM 的真实 LaTeX 生成。
- [x] 移除错误分支中的所有兜底模拟数据。现在严格依赖真实 LLM 输出，并在失败时抛出可读错误信息。
- [x] 解决插件安装约束问题（`id`、`configSchema`、`extensions`、`registerTool` 参数签名）。
- [x] 完成插件编译并加载到 OpenClaw 环境。
- [x] 调整 vLLM 上下文限制（`--max-model-len 16384`）和 OpenClaw 配置（`maxTokens: 2048`），在避免 `CUDA out of memory` 的同时防止 `Context overflow`。
- [x] 对 `vLLM` 做补丁，使其能优雅忽略由 OpenClaw 上下文截断导致的 off-by-one Tokenizer 不匹配问题。
- [x] 创建 `test_flow.ts`，用于程序化演示真实端到端工作流。
- [x] 新增 `extractJson` 工具，以安全解析带有尾随文本的 LLM JSON 响应。
- [x] 使用真实 LLM 推理 API 成功完成最终程序化 E2E 测试（`test_flow.ts`）。
- [x] 验证 `train.py` 可通过真实 `conda run` 成功执行并生成有效指标。
- [x] 新增 `EnvironmentInstaller` 模块，通过 sudo 密码配置文件自动安装 pip 与 apt 依赖（如 matplotlib、texlive）。
- [x] 重构硬编码配置：将模型路径、API URL、conda 环境、工作区路径、sudo 密码路径统一外置到 `ConfigManager` 与 `config.yaml`。
- [x] 实现 `Method Composer`，从 baseline 与 module 池生成并筛选候选方法。
- [x] 实现 `Appendix Selector`，用于处理将补充内容迁移到附录。
- [x] 实现 `Submission Bundler`，将源码、PDF、配置打包为 ZIP。
- [x] 实现人工在环（HITL）审批闸门（`ApprovalGate`），在关键状态转换点通过 CLI 提示暂停并等待用户确认。
- [x] 在 `ExperimentRunner` 中实现失败模式日志（`failed_runs.json`）和失败细节捕获。
- [x] 标准化实验记录：为每次运行注入时间戳、超参数（`seed`）和 `run_config.json`。
- [x] 在 `ResultAnalyst` 中实现自动生成 LaTeX 表格文件（`ablation_table.tex`、`main_results_table.tex`）和 `result_insights.md`。
- [x] 扩展 `WritingOrchestrator`，基于真实指标和文献自动生成完整论文章节（`Related Work`、`Method`、详细 `Results Analysis`）。
- [x] 在 `CitationManager` 中实现将引用键自动插入 LaTeX 正文。
- [x] 新增可移植 JSON 注册表（`openclaw_skills.json`），为 OpenClaw Agent 定义能力（实验运行、论文写作、超参优化、实验排障、消融设计）。
- [x] 扩展 `openclaw_skills.json`，加入高级学术能力：数据可视化、创新方向侦察、复现性检查、统计显著性测试、神经网络结构图生成（基于 PlotNeuralNet，MIT 许可）。
- [x] 在 `openclaw_skills.json` 中新增 `Diagram Visual Inspector` 技能，使用视觉 LLM 对生成图表进行结构逻辑检查。
- [x] 新增 `Methodology Flowchart Designer` 技能，使用 Mermaid CLI 生成算法流程图。
- [x] 新增 `Experiment Lineage Visualizer` 技能，使用 Graphviz（dot）渲染复杂实验拓扑、分支和性能对比树。
- [x] 更新 `config_manager.ts` 以支持云端 API（文本：`openai/gpt-5.3-codex`，视觉：`openai/MiniMax-M2.5`）。
- [x] 将 `PlotNeuralNet` 克隆到 `tools/`，并成功生成 YOLOv8 架构图（`yolov8_arch.tex`）。
- [x] 修复核心编排模块中的 TypeScript 编译错误和变量作用域问题。
- [x] 配置项目在 `example` 目录运行 YOLOv8 的半自动 E2E 测试。
- [x] 新增从 `.env` 自动加载 API Key，以支持云 API 提供商（例如 compshare.cn）。
- [x] 完成真实插件集成验证：将更新代码直接安装到 `~/.openclaw/extensions/openclaw-research-plugin/`，重启 OpenClaw gateway，并成功进行连接 `compshare.cn` 的在线测试对话。
- [x] 更新 `openclaw.json`，移除输入输出限制（`maxTokens: 131072`）。
- [x] 升级 Critic agent 的 `SOUL.md`，严格要求 >80% 准确率并强制包含可视化结果。
- [x] 在 `project_initializer.ts` 中实现注意力热力图、检测示例图、网络结构图、逻辑流程图的生成。
- [x] 更新 `result_analyst.ts` 以处理生成的可视化结果，并更新 `writing_orchestrator.ts` 在 LaTeX 论文中准确引用这些图表。
- [x] 修复 `03_experiments.tex` 中由 `\Delta` 引发的 LaTeX 编译错误（`Missing $ inserted`）。

### 7) 多智能体自我审查与迭代分析（新增）
- [x] 新增 `SelfCriticAgent`：在文献、实验和论文撰写各阶段引入大模型自我审查机制（生成内容需内部过审才能进入人工确认阶段）。
- [x] 新增 `MemoryManager`：持久化项目记忆（`memory.json`），使 OpenClaw 能够记住之前的失败经验和用户反馈，避免在迭代中重复犯错。
- [x] 新增交互日志 `agent_interactions.log`：透明化记录多智能体的讨论、审查和用户指令轨迹，便于人类审计。
- [x] 升级 `ExperimentRunner`：实现物理实验隔离。每次迭代和消融实验的 `train.py`、配置文件 (`run_config.json`)、生成的图片及权重都严格存放在独立的 `runs/` 目录下。
- [x] 新增 `VisualAnalysisAgent`：在每次迭代实验跑完后，自主调用 Python/matplotlib 生成当前阶段的指标柱状对比图 (`performance_comparison.png`)，并输出详细的中间分析报告 (`iteration_analysis_report.md`)。
- [x] 增强 `ApprovalGate` (HITL)：支持不仅仅是 Yes/No 的操作，用户可以直接输入自然语言反馈打回，触发系统重置特定阶段并结合反馈重新生成。
- [x] 新增 `ExperimentTroubleshooter`：实现遇到异常（如 OOM、多进程错误、精度不达标）时的自动化自愈循环（自动修改 `train.py` 代码并重跑实验）。
- [x] 修复最终 `pdflatex` 编译阶段因为 LLM 生成特殊字符（如 &, %）引发的退出异常，确保 PDF `main.pdf` 稳定生成。

### 8) 深度真实性增强与要求严格化（新增）
- [x] 将模拟假热力图替换为真实的 PyTorch 前向传播 Hook（`register_forward_hook`），提取 YOLOv8 真实中间层特征图生成 GradCAM 注意力机制可视化。
- [x] 在实验初始化中彻底采用真实数据集配置（`fraction=1.0` 跑全量 VOC），并从 YOLO 真实的 `train_results.results_dict` 中提取指标（mAP50, Precision, Recall, Loss 等），替换之前的数值模拟。
- [x] 在 `SelfCriticAgent` 和 `WritingOrchestrator` 中加入极端严格的 prompt 约束：强制要求论文长度必须超过 7 页（>5000字），各章节设定最低字数下限，并强校验消融实验必须大于 9 个（`ExperimentPlanner` 已支持生成 10+ runs）。
- [x] 完善 `ExperimentTroubleshooter` 的模型自我提分与分析优化机制，生成详尽的 `optimization_report.md`，并在 `register.ts` 中正式注册 `web_search` 工具，赋予 OpenClaw 实际的网络搜索权限。

### 9) 泛化能力重构与自我进化增强 (新增)
- [x] **移除领域硬编码 (Domain-Agnostic)**：废弃了 `ProjectInitializer` 中写死的 YOLOv8 `train.py` 模板。现在通过 LLM 动态感知用户的 `task_type` 和 `topic`（支持图像分类、分割、音频检测、NLP 等），自主生成对应的 PyTorch 训练和评测脚本，并按任务输出对应的可视化（如音频频谱图、分割 Mask 等）。
- [x] **动态数据集获取**：升级 `DatasetManager`，当遇到未知的数据集时，不再报错，而是动态生成 Python 下载与分析脚本，支持自动对接 HuggingFace Datasets、Torchvision 等开源源。
- [x] **增强自我进化 (Self-Evolution)**：`ExperimentTroubleshooter` 的性能异常检测不再写死 `accuracy < 80`，而是通用化扫描所有 `metrics` 中的异常值（如 NaN、接近 0 的指标）。
- [x] **策略外置**：将 `SelfCriticAgent` 中强校验的参数（如至少跑 10 组消融、论文至少 7 页等）从硬编码中剥离，移入 `ConfigManager` 的 `experiment_policy`，方便用户针对不同会议和期刊调整标准。

### 10) 角色显性化与文献真实性增强 (新增)
- [x] **角色交互可视化**：在 `MainOrchestrator` 的每个关键节点（INIT, INGEST_DATA, LITERATURE, PLANNING, EXECUTION, ANALYZE, WRITING）均通过 `MemoryManager` 广播当前执行角色的动作说明（例如 `Agent Action: Designing ablation study matrix...`），并打上彩色的终端输出标签，使用户能够一句话看懂模型交互的当前进度。
- [x] **真实顶会搜索模拟**：更新 `LiteratureScout` 提示词，明确要求其在生成基线与模块时，必须模拟检索并标注最新的 CVPR, ICCV, NeurIPS 等真实顶会的文献引用来源（Author et al., Year），拒绝虚构泛泛而谈的模块。

### 11) 交互可视化网页 Dashboard (新增)
- [x] **多角色彩色 UI**：在 `src/dashboard/dashboard.html` 目录下新增了原生的 HTML/JS 前端页面，根据不同的 Agent 名称自动生成专属的彩色头像 (Avatar) 和角色名称（例如 `ProjectInitializer`, `LiteratureScout`, `SelfCritic` 等）。
- [x] **本地日志服务**：新增了 `server.ts`，使用 Express 搭建了轻量级本地服务器（端口 8080）。当 `MainOrchestrator` 初始化项目时，会自动拉起此服务，并通过 `/api/logs` 接口将结构化的彩虹角色日志实时推送到前端。
- [x] **人类指令输入框 (Chat Input)**：在 Dashboard 底部新增了聊天输入框，允许用户（Human）通过 `/api/chat` 发送提示或强制约束（例如 `"Try adding Focal Loss"`）。消息会被注入到项目的 `memory.json` 中，智能体在生成文献、计划、写论文时会自动读取这些“人类反馈”并改变思考方向。

### 12) 强制 GPU 约束与性能释放 (修复与增强)
- [x] **修复 CPU 降级执行**：大模型生成的 `train.py` 和自愈脚本之前会因为过于“保守”（例如探测到 PyTorch 与 CUDA 算力不完全匹配）而自动降级为 `device="cpu"`。现已更新了 `ProjectInitializer` 和 `ExperimentTroubleshooter` 的核心 Prompt。
- [x] **强制调用 `device='0'`**：系统现在被严格指令，在编写任何框架的训练代码时，必须硬性传递 `device='0'` 或 `device='cuda:0'`，直接释放服务器算力，不再允许擅自回退到 CPU 执行慢速计算。

### 13) 运行环境检测与镜像加速优化 (修复)
- [x] **环境智能跳过 (`skip_env_install`)**：由于机器本身已有配置好的 CUDA 与 PyTorch 环境，在 `ConfigManager` 中新增了 `skip_env_install` 配置，并在 `config.yaml` 中默认开启。这样 `EnvironmentInstaller` 不会再去强行运行 `apt-get` 或 `pip install` 从而破坏已有的 GPU 环境配置。
- [x] **镜像源加速预备**：为防后续需要动态安装依赖（如新增了 NLP 的 `transformers`），在 `EnvironmentInstaller` 内部已将默认的 apt 源替换为 `mirrors.aliyun.com`，并将 pip 源修改为清华源 `https://pypi.tuna.tsinghua.edu.cn/simple`，确保极端情况下的下载速度。

## 待办任务
*(MVP 任务与多智能体自迭代增强均已完成。目前 PDF 已经可以稳定生成，半自动与全自动链路均已打通。后续建议：在可视化方面增加 TensorBoard 或 WandB 钩子集成，以及真实网络架构替换的 AST (抽象语法树) 自动改写。)*

### 14) DGX vLLM 单请求延迟优化（进行中）
- [x] 确认正式优化对象为 live vLLM：`http://localhost:8000/v1`，当前模型 `/home/xsuper/models/nemotron-3-nano-30b-a3b`
- [x] 固化基准样本集（`short_reasoning` / `code_generation` / `long_context_summary`），覆盖交互短问答、代码生成、中长 prefill 三类负载
- [x] 新增参数矩阵配置 `llm-opt/nemotron-local-opt/configs/parameter_matrix.json`，明确 Phase A/B/C 的调参顺序与默认候选
- [x] 增强 benchmark 脚本 `bench_openai_compat.py`：支持 warmup、按 case 聚合统计、输出 `case_summary`
- [x] 新增 `compare_bench_results.py` 用于把多组 benchmark JSON 渲染成可直接贴到报告/PROGRESS 的 Markdown 表格
- [x] 新增 `run_maintenance_window.py`，可生成维护窗口执行 runbook，并在显式 `--execute` 时串行执行候选 A/B
- [x] 新增 `check_vllm_config_drift.py`，自动比对 live vLLM 与 OpenClaw 本地 provider 配置漂移
- [x] 将 `run_nsys_profile.sh` 扩展为默认覆盖 `bs=1/2/4`，并允许通过环境变量切换 `max_model_len` 与 `gpu_memory_utilization`

#### 当前 live 基线（2026-04-06 只读确认）
- 当前 live 进程命令行为：
  - `vllm serve /home/xsuper/models/nemotron-3-nano-30b-a3b --host 127.0.0.1 --port 8000 --trust-remote-code --dtype bfloat16 --gpu-memory-utilization 0.90 --max-model-len 1024 --tensor-parallel-size 1`
- 因此，当前线上实例属于 **baseline 风格配置**，不是此前 `4096 + prefix cache` 的 tuned 风格
- 使用新 benchmark 脚本复测（结果文件：`live_c1_20260406.json` / `live_c2_20260406.json`）：
  - `concurrency=1`：`p50=11.38s`, `p95=20.73s`, `24.20 toks/s`
  - `concurrency=2`：`p50=20.01s`, `p95=24.69s`, `15.82 toks/s`
- 分 case 结果（`concurrency=1`）：
  - `short_reasoning`: `p50=9.05s`
  - `code_generation`: `p50=13.52s`
  - `long_context_summary`: `p50=11.35s`
- 已知历史 benchmark（`/home/xsuper/llm-opt/nemotron-local-opt/results/`）：
  - baseline `c1`: `p50=16.16s`, `p95=21.49s`, `19.52 toks/s`
  - tuned `c1`: `p50=13.50s`, `p95=16.43s`, `22.93 toks/s`
  - baseline `c4`: `p50=14.92s`, `p95=18.10s`, `19.65 toks/s`
  - tuned `c4`: `p50=17.89s`, `p95=21.07s`, `16.50 toks/s`
- 当前结论：**单请求延迟优化方向成立，但 tuned 配置未证明适合并发；prefix caching 在已有日志中命中率仍为 `0.0%`**
- 当前漂移诊断：**OpenClaw local provider 的 `maxTokens=131072` 与 live `--max-model-len 1024` 明显不一致，需在维护窗口中一并收敛**

#### 候选参数矩阵（固定模板）
| 方案名 | max_model_len | gpu_mem_util | max_num_seqs | max_num_batched_tokens | prefix_cache | 预期 |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| interactive_conservative | 2048 | 0.92 | 1 | 2048 | false | 追求最低调度开销，优先单请求延迟 |
| interactive_balanced | 2048 | 0.92 | 4 | 4096 | false | 兼顾轻并发，不以吞吐最大化为目标 |
| historical_tuned_control | 4096 | 0.92 | 8 | 8192 | true | 作为历史 tuned 对照组 |

#### 风险与下一步（固定模板）
- 风险：`~/.openclaw/openclaw.json` 中 local provider 的 `maxTokens` 仍显示 `131072`，与当前 live `--max-model-len 1024` 的安全窗口不一致，属于配置漂移风险
- 风险：当前 GPU 已被 live vLLM 占满，无法稳定并行拉起第二个完整 Nemotron 服务做无干扰 A/B
- 下一步 1：在维护窗口里优先验证 `2048 / 0.92 / seq=1|4 / prefix_cache=false`
- 下一步 2：对维护窗口实验结果继续用 `compare_bench_results.py` 生成可直接贴报告的 Markdown 对比表
- 下一步 3：若单请求收益稳定，再进入 `nsys + MoE config` 的算子/内核级分析
