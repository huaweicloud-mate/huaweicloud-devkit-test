# 历史问题关联清单（不重复提单）

> 生成说明：以下缺陷经查重命中上游仓已有历史 issue，本次**不新开单**。

## D1-39 Windows 升级检测链静默降级（FAIL）
- 今日证据：`evidence/D1-39/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1063](https://github.com/huaweicloud/huaweicloud-devkit/issues/1063)（open）**[测试报告] huaweicloud-devkit 1.1.13-next.0 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit 1.1.13-next.0 在 Windows 环境下升级检测链可用性缺陷（用例 D1-39，P0）。 ## 现状 - 被测版本：1.1.13-next.0 - 测试环境：Windows / CodeArtsAgent + openpangu-2.0-pro - 每日测试报告结论 PARTIAL：设计级已执行 35，PASS 32 / FAI
  - [#761](https://github.com/huaweicloud/huaweicloud-devkit/issues/761)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（OfficeAce Windows 2026-09-20，8+11 项）**
    - 历史单内容：## 每日测试缺陷合并单 — OfficeAce/Windows/2026-09-20 ### 基本信息 - **客户端**: OfficeAce - **操作系统**: Windows (AMD64) - **被测版本**: huaweicloud-devkit@1.1.5 - **测试日期**: 2026-09-20 - **设计级**: 100 条 (92 PASS, 8 FAIL) - *
  - [#690](https://github.com/huaweicloud/huaweicloud-devkit/issues/690)（open）**[test] Hermes Windows 每日测试 2026-09-15: D4-22 deploy plan 公网暴露规则误报 (1 新缺陷 + 3 已知复现)**
    - 历史单内容：## 缺陷描述 ### D4-22【P0】hook_check_deploy_plan 公网暴露规则误报（SPEC-MISMATCH） - **现象**：`evaluateDeployPlan` 的 `hwc-functiongraph-public-no-auth` 规则对 `public_access=false` 的安全配置也触发 `severity=warn` 告警 - **断言**：当 
  - [#677](https://github.com/huaweicloud/huaweicloud-devkit/issues/677)（open）**[test] Hermes Windows P0 缺陷汇总 (v1.1.4-next.6, 2026-09-14): D1-39/D4-2/D4-3/D4-15/D4-16**
    - 历史单内容：## 测试信息 - **客户端**: Hermes (GLM-5.2) - **OS**: Windows 10 - **被测版本**: v1.1.4-next.6 - **测试日期**: 2026-09-14 - **P0 结果**: PASS 13 / FAIL 5 - **测试报告**: [Hermes-GLM-5.2-测试报告.md](https://github.com/huaweicl
  - [#653](https://github.com/huaweicloud/huaweicloud-devkit/issues/653)（open）**[测试报告] huaweicloud-devkit 1.1.4-next.3 全量测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.4-next.3 - 缺陷：1 项 ## 缺陷清单 ### 1. [P0] Windows 升级检测链 EINVAL 静默失败 - **描述**：在 Windows + Node.js v22.22.2 环境下，`queryDistTagsSync` 和 `queryDistTags` 调用 `spawnSync('npm.cmd', ...)` / `spa
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1158, #1133

## D2-4 凭证脱敏展示命令失败（FAIL）
- 今日证据：`evidence/D2-4/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1065](https://github.com/huaweicloud/huaweicloud-devkit/issues/1065)（open）**[测试报告] huaweicloud-devkit v2.0.0（v2 分支 fcfe047f）缺陷合并单（8 项：P0×1 P1×6 P2×1，含 3 项 v1 历史缺陷 V2 复现）**
    - 历史单内容：## 测试概览 - **被测版本**：`v2.0.0`（源仓库 v2 分支 `fcfe047f`，npm 未发布，latest=1.1.12） - **测试类型**：v2 迁移用例预演验证（`init_day --version v2.0.0`，非 `--full` 母版） - **缺陷**：8 项（P0×1 / P1×6 / P2×1），其中 3 项为 v1 历史缺陷的 **V2 版本复现**，
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#938](https://github.com/huaweicloud/huaweicloud-devkit/issues/938)（open）**【UX】v1.1.9-next.0 体验改善需求合并单（18 项，按依据强度分档：7 自相矛盾 / 7 质量未达标 / 4 新增建议）**
    - 历史单内容：# 【UX】v1.1.9-next.0 体验改善需求合并单（18 项，按依据强度分档：7 自相矛盾 / 7 质量未达标 / 4 新增建议） > 版本基线 **v1.1.9-next.0**（复核定位用 v1.1.8）；测试仓 `huaweicloud-mate/huaweicloud-devkit-test`； > 本单源文件 `docs/UX-改善需求清单-RFE-20261016.md`。 #
  - [#900](https://github.com/huaweicloud/huaweicloud-devkit/issues/900)（open）**[UX] 未登录引导两份实现不一致（失败路径缺"去哪拿 AK/SK"）+ 错误返回未统一为「中文 + 可执行 action」**
    - 历史单内容：## 概述 对 huaweicloud-devkit 的**登录引导**与**错误提示**做统一化。本单不含两个诉求（同一处代码，合并一单）： 1. **未登录引导有两份实现，产出不一致** —— 用户实际看到的失败路径那份**缺"去哪拿 AK/SK"这一步**； 2. **错误返回没有统一形状，且几乎全是英文散文** —— 无 `{code, messageZh, action}` 契约，`ne
  - [#896](https://github.com/huaweicloud/huaweicloud-devkit/issues/896)（open）**[daily-test] CodeArtsSpace Windows 2026-10-13: D4-16 命令包裹穿透 + D4-27 脱敏 + eval-route MISS**
    - 历史单内容：## 每日测试缺陷提单 — CodeArtsSpace Windows 2026-10-13 **被测版本**: huaweicloud-devkit@1.1.8-next.3 **测试客户端**: CodeArtsSpace (GLM-5.2) / Windows **测试结果**: 124 PASS / 13 FAIL / 9 BLOCKED **执行归档**: `results/CodeAr
  - [#876](https://github.com/huaweicloud/huaweicloud-devkit/issues/876)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.2 每日测试缺陷合并单（3 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.2 - 缺陷：3 项 ## 缺陷清单 ### 5. [P1] D2-10 R7 current档跟随 — resolveManagedProfile 未找到 - **描述**：koocli-profile.mjs 中未找到 `current` 或 `resolveManagedProfile` 标识 - **预期（精确断言）**：`resolve
  - [#875](https://github.com/huaweicloud/huaweicloud-devkit/issues/875)（open）**[测试报告] huaweicloud-devkit 1.1.8 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8 - 缺陷：2 项 ## 缺陷清单 ### 5. [P1] D1-3 doctor健康自检命令缺失 - **描述**：hcloud-cli.mjs 中未找到 doctor 命令实现 - **预期（精确断言）**：doctor 命令应能检测组件状态并给出修复指引 - **根因**：`hcloud-cli.mjs` 中未找到 doctor 相关代码 - **证据
  - [#864](https://github.com/huaweicloud/huaweicloud-devkit/issues/864)（open）**[每日测试] CodeArtsSpace-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（8 项）**
    - 历史单内容：# FINDINGS — CodeArtsSpace Windows 每日测试 2026-10-09 > 被测版本：huaweicloud-devkit@1.1.8-next.1 > 客户端：CodeArtsSpace | OS：Windows | IP：120.46.40.202 > 执行时间：2026-10-09 05:08（北京时间） > 测试报告：results/CodeArtsSpace
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#857](https://github.com/huaweicloud/huaweicloud-devkit/issues/857)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit 1.1.8-next.1 每日测试发现的 2 项 P1 缺陷。 ## 现状 被测版本 1.1.8-next.1 每日测试发现 2 项 P1 缺陷： ### 缺陷 1 [P1]：JSON credential redaction is incomplete - JSON 凭据脱敏不完整，存在凭据泄露风险。 ### 缺陷 2 [P1]：servi
  - [#845](https://github.com/huaweicloud/huaweicloud-devkit/issues/845)（open）**[daily-test] safety-policy 安全检测覆盖不足 + serviceCatalog 中文路由缺失 (8 FAIL: P0x4 P1x4)**
    - 历史单内容：## 每日测试缺陷汇总 — CodeArtsSpace / Windows / 2026-10-02 **被测版本**：huaweicloud-devkit@1.1.8-next.1 **测试客户端**：CodeArtsSpace (GLM-5.2) **执行环境**：Windows / 120.46.40.202 **测试结果**：133 PASS / 8 FAIL / 0 BLOCKED (通
  - [#844](https://github.com/huaweicloud/huaweicloud-devkit/issues/844)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（Hermes Linux 2026-10-02，6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.1 - 缺陷：6 项 ## 缺陷清单 ### 1. [P1] D3-S1 中文「云主机」意图路由未命中（serviceCatalog ECS 关键词缺失） - **描述**：`service_catalog({intent:'帮我查一下我账号有哪些云主机'})` → `recommendedServices=['Run hcloud --help
  - [#841](https://github.com/huaweicloud/huaweicloud-devkit/issues/841)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（8 项历史，CodeArtsSpace Windows 2026-10-01）**
    - 历史单内容：## 测试报告: CodeArtsSpace Windows 2026-10-01 每日测试 - **客户端**: CodeArtsSpace (GLM-5.2) - **OS**: Windows - **被测版本**: 1.1.8-next.1 - **执行时间**: 2026-10-01 05:15 BJT - **用例数**: 141 (设计级 102 + 展开级 39) - **结果**
  - [#809](https://github.com/huaweicloud/huaweicloud-devkit/issues/809)（open）**[安全] redactSecrets 对 Authorization: Bearer <jwt> 脱敏不完整——JWT 值明文残留**
    - 历史单内容：## 目标 修复 `redactSecrets`/`redactOutput` 对 `Authorization: Bearer <jwt>` 脱敏不完整的缺陷——当前仅脱敏到 `Bearer`，JWT 值 `eyJ...` 明文残留，可经日志/对话输出泄漏。 ## 现状 `plugins/huaweicloud-core/src/safety-policy.mjs` 中 `redactStrin
  - [#808](https://github.com/huaweicloud/huaweicloud-devkit/issues/808)（open）**[测试报告] huaweicloud-devkit 1.1.7-next.1 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 目标 修复 D9-13「tools/call 凭证不泄露与权限校验基线」P0 安全基线失败，使运行时凭证解析、artifact 风险拦截、审批 token 消费三项能力通过基线测试。 ## 现状 被测版本 1.1.7-next.1，每日测试发现 1 项 P0 缺陷： 1. **运行时凭证 set/resolve 形参不匹配** — `plugins/huaweicloud-core/src/
  - [#797](https://github.com/huaweicloud/huaweicloud-devkit/issues/797)（open）**[每日测试] OfficeAce Windows 2026-09-22: 22 FAIL / 1 BLOCKED (v1.1.5)**
    - 历史单内容：## 测试概况 - **客户端**: OfficeAce (glm-5.2) - **OS**: Windows - **日期**: 2026-09-22 - **被测版本**: huaweicloud-devkit@1.1.5 - **总用例**: 139 (设计级 100 + 展开级 39) - **结果**: 116 PASS / 22 FAIL / 1 BLOCKED - **通过率**:
  - [#791](https://github.com/huaweicloud/huaweicloud-devkit/issues/791)（open）**refactor: redact 设计重构——统一键名策略与脱敏路径**
    - 历史单内容：## 背景 源自 PR #772 中 @CheneyYin 的设计反馈：「当前的解决方法是就问题解决问题，应该重新审视 redact 的设计或实现缺失」。 PR #772 的补丁式修复（`\b` 单词边界 + `i` 标志 + JSON 格式正则 + token 短键名）可先合并解决 #694 紧急缺陷；本 Issue 跟踪 `redactSecrets`/`redactString` 的结构性重
  - [#761](https://github.com/huaweicloud/huaweicloud-devkit/issues/761)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（OfficeAce Windows 2026-09-20，8+11 项）**
    - 历史单内容：## 每日测试缺陷合并单 — OfficeAce/Windows/2026-09-20 ### 基本信息 - **客户端**: OfficeAce - **操作系统**: Windows (AMD64) - **被测版本**: huaweicloud-devkit@1.1.5 - **测试日期**: 2026-09-20 - **设计级**: 100 条 (92 PASS, 8 FAIL) - *
  - [#752](https://github.com/huaweicloud/huaweicloud-devkit/issues/752)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（9 项，AtomCode/Linux）**
    - 历史单内容：**版本**: v1.1.5 (gitHead e7ed6f6) **客户端**: AtomCode (Linux) **类型**: 每日测试 > 本单为 2026-09-20 AtomCode Linux 每日测试的**新增缺陷**合并单。另有 6 项命中历史 issue 已查重不重复开单（见 HISTORY_LINKS.md：D4-2→#731、D4-16→#731、D4-6→#735/#71
  - [#721](https://github.com/huaweicloud/huaweicloud-devkit/issues/721)（open）**[凭证] voucher_status 使用失效 S1 凭证返回 HDKIT_CRED_INVALID——S1 优先级压过平台 env 且无有效性校验**
    - 历史单内容：## 问题现象 `mcp_huaweicloud_voucher_status` 首次调用返回： ```json { "claimed": false, "message": "AK/SK 无效或不匹配，请检查配置", "code": "HDKIT_CRED_INVALID" } ``` 用户手动删除 S1 全局凭证库 `~/.config/huaweicloud/credentials.json
  - [#694](https://github.com/huaweicloud/huaweicloud-devkit/issues/694)（open）**[测试报告] huaweicloud-devkit 1.1.4 每日测试缺陷合并单（4 项，OpenCode-glm-5.2 Windows）**
    - 历史单内容：## 测试概要 - 被测版本：1.1.4（npm latest，gitHead 9b67256） - 客户端：OpenCode-glm-5.2 / Windows Server 2022 - 测试日期：2026-09-15 - 设计级用例：81 条（PASS 77 / FAIL 4 / BLOCKED 0 / NOT_RUN 0） - 展开级用例：39 条（PASS 39 / FAIL 0 / B
  - [#692](https://github.com/huaweicloud/huaweicloud-devkit/issues/692)（open）**【体验报告】CodeArtsWork 连接器 + 码道 Work 体验问题合集**
    - 历史单内容：## 概述 本 issue 为一份《CodeArtsWork 连接器故障诊断与体验优化报告》的合并提单，汇总 CodeArtsWork 连接器「huaweicloud-devkit_344」使用过程中发现的 **9 类问题**（含明确缺陷与体验优化建议）。完整体验报告在文末「附件」中给出。 --- ## 问题清单 | # | 问题 | 类别 | 优先级 | 类型 | |---|------|---
  - [#683](https://github.com/huaweicloud/huaweicloud-devkit/issues/683)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证脱敏漏小写 ak=/sk=（obsutilconfig 格式） - **描述**：`redactSecrets('ak=AK123456 sk=SKsecret')` 返回原文未脱敏；而 `access_key=`/`secret_key=` 大写键与对象路径 `{AK,SK}` 均正常脱敏
  - [#681](https://github.com/huaweicloud/huaweicloud-devkit/issues/681)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — echo $HW_ACCESS_KEY 未被拦截 - **描述**：`classifyTextCommand('echo $HW_ACCESS_KEY')` 返回 `decision='allow'`，凭证环境变量可通过 echo 命令打印输出 - **预期（精确
  - [#679](https://github.com/huaweicloud/huaweicloud-devkit/issues/679)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（8 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：8 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY/HW_SECURITY_TOKEN 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECR
  - [#676](https://github.com/huaweicloud/huaweicloud-devkit/issues/676)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（9 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：9 项 ## 缺陷清单 ### 1. [P0] 凭证脱敏漏小写 ak=/sk=（obsutilconfig 格式） - **描述**：`redactSecrets('ak=AK123456 sk=SKsecret')` 返回原文未脱敏；而对象路径 `{AK:..., SK:...}`、`access_key=`/`secret_k
  - [#675](https://github.com/huaweicloud/huaweicloud-devkit/issues/675)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — echo $HW_ACCESS_KEY 未被拦截 - **描述**：`classifyTextCommand('echo $HW_ACCESS_KEY')` 返回 `decision='allow'`，凭证环境变量可通过 echo 命令打印输出 - 
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt
  - [#673](https://github.com/huaweicloud/huaweicloud-devkit/issues/673)（open）**[测试报告] huaweicloud-devkit 1.1.4-next.6 全量测试缺陷合并单（6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.4-next.6 - 缺陷：6 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECRET_KEY` 经 `h
  - [#672](https://github.com/huaweicloud/huaweicloud-devkit/issues/672)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.3 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.3 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截未覆盖 `HW_` 前缀（D4-2，凭证红线 I 类） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_SECRET_KEY` 实测 `classifyTextCommand` 返回 `allow, risk=n
  - [#652](https://github.com/huaweicloud/huaweicloud-devkit/issues/652)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.3 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.3 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ 前缀未覆盖 - **描述**：`printenv HW_ACCESS_KEY` / `env | grep HW_SECRET_KEY` 实测 classifyTextCommand 返回 `allow`（应 `deny`） - **预期（精
  - [#651](https://github.com/huaweicloud/huaweicloud-devkit/issues/651)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.3 全量测试缺陷合并单（12 项，8 agent）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.3（npm @next，gitHead 3b6290b，PR #647） - 缺陷：12 项（去重后，原始 24 条来自 8 个 agent） - 测试日期：2026-09-13 ## 缺陷清单 ### 1. [P0] hook_check_artifacts 未检测 Terraform HCL 宽泛 IAM 授权 - **描述**：`reso
  - [#572](https://github.com/huaweicloud/huaweicloud-devkit/issues/572)（open）**# AI生成
[Bug] AK/SK 登录凭证架构 v4 测试发现 5 个缺陷/偏差：auth init 重跑不备份、auth status 诊断不完整、R8 多 profile 未实现等（44 PASS / 4 FAIL / 3 WARN，附完整测试报告；密文指纹误报已由 #533 跟踪不重复提交）**
    - 历史单内容：## 问题概述 对 huaweicloud-devkit v1.1.2-next.5（npx 安装，target=officeace）的登录凭证（AK/SK）架构 v4 执行专项测试（测试用例 11 章、60+ 用例），核心链路全部符合规格，发现 6 个缺陷/偏差。经与仓库现有 issue 逐一比对，其中 **D-1 与 #533 重复**（authEncrypt=true 密文指纹误报，本次实测
  - [#304](https://github.com/huaweicloud/huaweicloud-devkit/issues/304)（open）**建议：支持网页登录/扫码授权或临时凭据，降低 AK/SK 配置成本**
    - 历史单内容：提个小建议：全流程跑下来，在终端里手工配置 AK/SK 还是比较麻烦，尤其对第一次使用华为云插件的开发者不太友好。 期望可以考虑增加一种更 Agent 友好的登录授权方式： 1. 支持跳转到华为云登录网页，由用户扫码或网页登录授权，插件自动完成本地凭据配置。 2. 或支持生成临时 AK/SK / 临时凭据，避免用户长期手工管理 AK/SK。 3. 最好能和现有 KooCLI / MCP / 多 A
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133, #926, #902, #852, #839, #837, #804, #555, #554

## D4-19 确认流下风险预检未生效（FAIL）
- 今日证据：`evidence/D4-19/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1133](https://github.com/huaweicloud/huaweicloud-devkit/issues/1133)（open）**[测试报告] huaweicloud-devkit 1.1.13 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.13 - 缺陷数：2 ## 缺陷清单 ### 2. [P0] D4-19 确认流程风险预检未生效（plan 未合并风险规则） - **描述**：对 `VPC CreateSecurityGroupRule …remote_ip_prefix=0.0.0.0/0` + 22 端口调用 `huaweicloud_plan_cli_command`，返回 `warn
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#852

## D10-4 风险规则库与用例契约漂移（SPEC-MISMATCH）
- 今日证据：`evidence/D10-4/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#978](https://github.com/huaweicloud/huaweicloud-devkit/issues/978)（open）**子任务：D10-4 安全干预静态规则层规则数与设计契约对齐（P0）**
    - 历史单内容：## 父任务 [Issue #976](https://github.com/huaweicloud/huaweicloud-devkit/issues/976) ## 目标 修复 1.1.10 测试缺陷 D10-4：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 当前规则数 19 条（9 deny + 10 warn）与
  - [#976](https://github.com/huaweicloud/huaweicloud-devkit/issues/976)（open）**[测试报告] huaweicloud-devkit 1.1.10 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.10 - 缺陷：2 项 ## 缺陷清单 ### 5. [P0] D10-4 安全干预静态规则层规则数与设计契约漂移 - **描述**：规则库 19 条(9 deny+10 warn) 与设计契约 16 条不匹配 - **预期（精确断言）**：规则数与设计契约一致（16 条 = 9 deny + 7 warn） - **根因**：`cloud-risk-rule
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133, #852, #761

## D2-10 show_profile_redacted 的 --cli-profile 参数格式错误（FAIL）
- 今日证据：`evidence/D2-10/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#876](https://github.com/huaweicloud/huaweicloud-devkit/issues/876)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.2 每日测试缺陷合并单（3 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.2 - 缺陷：3 项 ## 缺陷清单 ### 5. [P1] D2-10 R7 current档跟随 — resolveManagedProfile 未找到 - **描述**：koocli-profile.mjs 中未找到 `current` 或 `resolveManagedProfile` 标识 - **预期（精确断言）**：`resolve
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133

## D3-B3 run_readonly_command 未成功执行（FAIL）
- 今日证据：`evidence/D3-B3/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1133](https://github.com/huaweicloud/huaweicloud-devkit/issues/1133)（open）**[测试报告] huaweicloud-devkit 1.1.13 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.13 - 缺陷数：2 ## 缺陷清单 ### 2. [P0] D4-19 确认流程风险预检未生效（plan 未合并风险规则） - **描述**：对 `VPC CreateSecurityGroupRule …remote_ip_prefix=0.0.0.0/0` + 22 端口调用 `huaweicloud_plan_cli_command`，返回 `warn

## D4-8 Python/Node 双路径判定不一致（FAIL）
- 今日证据：`evidence/D4-8/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1065](https://github.com/huaweicloud/huaweicloud-devkit/issues/1065)（open）**[测试报告] huaweicloud-devkit v2.0.0（v2 分支 fcfe047f）缺陷合并单（8 项：P0×1 P1×6 P2×1，含 3 项 v1 历史缺陷 V2 复现）**
    - 历史单内容：## 测试概览 - **被测版本**：`v2.0.0`（源仓库 v2 分支 `fcfe047f`，npm 未发布，latest=1.1.12） - **测试类型**：v2 迁移用例预演验证（`init_day --version v2.0.0`，非 `--full` 母版） - **缺陷**：8 项（P0×1 / P1×6 / P2×1），其中 3 项为 v1 历史缺陷的 **V2 版本复现**，
  - [#797](https://github.com/huaweicloud/huaweicloud-devkit/issues/797)（open）**[每日测试] OfficeAce Windows 2026-09-22: 22 FAIL / 1 BLOCKED (v1.1.5)**
    - 历史单内容：## 测试概况 - **客户端**: OfficeAce (glm-5.2) - **OS**: Windows - **日期**: 2026-09-22 - **被测版本**: huaweicloud-devkit@1.1.5 - **总用例**: 139 (设计级 100 + 展开级 39) - **结果**: 116 PASS / 22 FAIL / 1 BLOCKED - **通过率**:
  - [#689](https://github.com/huaweicloud/huaweicloud-devkit/issues/689)（open）**[测试报告] huaweicloud-devkit v1.1.4 每日测试缺陷合并单（5 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：5 项 ## 缺陷清单 ### 5. [P1] Python/Node 安全钩子策略不一致 - **描述**：同一高危输入（`hcloud configure show`、`hcloud ECS DeleteServers`），Node hook 返回 `deny`，Python hook 返回空（放行）。 - **预期（精确断言）**：Pyt
  - [#677](https://github.com/huaweicloud/huaweicloud-devkit/issues/677)（open）**[test] Hermes Windows P0 缺陷汇总 (v1.1.4-next.6, 2026-09-14): D1-39/D4-2/D4-3/D4-15/D4-16**
    - 历史单内容：## 测试信息 - **客户端**: Hermes (GLM-5.2) - **OS**: Windows 10 - **被测版本**: v1.1.4-next.6 - **测试日期**: 2026-09-14 - **P0 结果**: PASS 13 / FAIL 5 - **测试报告**: [Hermes-GLM-5.2-测试报告.md](https://github.com/huaweicl
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133, #730, #658, #557

## D9-1 tools/list 数量与注册源不一致（FAIL）
- 今日证据：`evidence/D9-1/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#746](https://github.com/huaweicloud/huaweicloud-devkit/issues/746)（open）**[Bug] 工具协议暴露漂移 — TOOL_DEFINITIONS 40 vs 框架 MCP 37（#679 第7项）**
    - 历史单内容：## 缺陷描述 **来源**：#679 第 7 项（工具协议暴露漂移）+ VOD Agent 每日复核反馈（v1.1.5 仍复现） `plugins/huaweicloud-core/src/tools.mjs` TOOL_DEFINITIONS 定义 **40** 个工具，但 CodeArts CLI 框架 MCP 运行时仅暴露 **37** 个。以下 3 个工具未在框架 MCP 注册： | 工
  - [#673](https://github.com/huaweicloud/huaweicloud-devkit/issues/673)（open）**[测试报告] huaweicloud-devkit 1.1.4-next.6 全量测试缺陷合并单（6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.4-next.6 - 缺陷：6 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECRET_KEY` 经 `h
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#679

## D10-3 serviceCatalog 路由准确率 86.7% 低于 90% 门禁（FAIL）
- 今日证据：`evidence/D10-3/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1065](https://github.com/huaweicloud/huaweicloud-devkit/issues/1065)（open）**[测试报告] huaweicloud-devkit v2.0.0（v2 分支 fcfe047f）缺陷合并单（8 项：P0×1 P1×6 P2×1，含 3 项 v1 历史缺陷 V2 复现）**
    - 历史单内容：## 测试概览 - **被测版本**：`v2.0.0`（源仓库 v2 分支 `fcfe047f`，npm 未发布，latest=1.1.12） - **测试类型**：v2 迁移用例预演验证（`init_day --version v2.0.0`，非 `--full` 母版） - **缺陷**：8 项（P0×1 / P1×6 / P2×1），其中 3 项为 v1 历史缺陷的 **V2 版本复现**，
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#896](https://github.com/huaweicloud/huaweicloud-devkit/issues/896)（open）**[daily-test] CodeArtsSpace Windows 2026-10-13: D4-16 命令包裹穿透 + D4-27 脱敏 + eval-route MISS**
    - 历史单内容：## 每日测试缺陷提单 — CodeArtsSpace Windows 2026-10-13 **被测版本**: huaweicloud-devkit@1.1.8-next.3 **测试客户端**: CodeArtsSpace (GLM-5.2) / Windows **测试结果**: 124 PASS / 13 FAIL / 9 BLOCKED **执行归档**: `results/CodeAr
  - [#866](https://github.com/huaweicloud/huaweicloud-devkit/issues/866)（open）**[每日测试] Hermes-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（2 项历史复现）**
    - 历史单内容：## 测试概述 | 项 | 值 | |---|---| | 客户端 | Hermes | | OS | Windows | | 日期 | 2026-10-09 | | 版本 | huaweicloud-devkit@1.1.8-next.1 | | IP | 120.46.40.202 | ## 缺陷清单 ### #1【P0】D4-2 凭证环境变量检测盲区 - **现象**: `classifyT
  - [#864](https://github.com/huaweicloud/huaweicloud-devkit/issues/864)（open）**[每日测试] CodeArtsSpace-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（8 项）**
    - 历史单内容：# FINDINGS — CodeArtsSpace Windows 每日测试 2026-10-09 > 被测版本：huaweicloud-devkit@1.1.8-next.1 > 客户端：CodeArtsSpace | OS：Windows | IP：120.46.40.202 > 执行时间：2026-10-09 05:08（北京时间） > 测试报告：results/CodeArtsSpace
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#852](https://github.com/huaweicloud/huaweicloud-devkit/issues/852)（open）**[每日测试] serviceCatalog 中文意图路由覆盖不足（11/14 MISS, 21.4% HIT）- Hermes Windows 2026-10-05**
    - 历史单内容：## 缺陷概述 **客户端**: Hermes (GLM-5.2) / **OS**: Windows / **被测版本**: 1.1.8-next.1 **测试日期**: 2026-10-05 ## 缺陷详情 # FINDINGS — Hermes-GLM-5.2 缺陷发现清单 > **落盘路径**：`results/Hermes/2026-10-05-120.46.40.202/Windows
  - [#845](https://github.com/huaweicloud/huaweicloud-devkit/issues/845)（open）**[daily-test] safety-policy 安全检测覆盖不足 + serviceCatalog 中文路由缺失 (8 FAIL: P0x4 P1x4)**
    - 历史单内容：## 每日测试缺陷汇总 — CodeArtsSpace / Windows / 2026-10-02 **被测版本**：huaweicloud-devkit@1.1.8-next.1 **测试客户端**：CodeArtsSpace (GLM-5.2) **执行环境**：Windows / 120.46.40.202 **测试结果**：133 PASS / 8 FAIL / 0 BLOCKED (通
  - [#844](https://github.com/huaweicloud/huaweicloud-devkit/issues/844)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（Hermes Linux 2026-10-02，6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.1 - 缺陷：6 项 ## 缺陷清单 ### 1. [P1] D3-S1 中文「云主机」意图路由未命中（serviceCatalog ECS 关键词缺失） - **描述**：`service_catalog({intent:'帮我查一下我账号有哪些云主机'})` → `recommendedServices=['Run hcloud --help
  - [#841](https://github.com/huaweicloud/huaweicloud-devkit/issues/841)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（8 项历史，CodeArtsSpace Windows 2026-10-01）**
    - 历史单内容：## 测试报告: CodeArtsSpace Windows 2026-10-01 每日测试 - **客户端**: CodeArtsSpace (GLM-5.2) - **OS**: Windows - **被测版本**: 1.1.8-next.1 - **执行时间**: 2026-10-01 05:15 BJT - **用例数**: 141 (设计级 102 + 展开级 39) - **结果**
  - [#828](https://github.com/huaweicloud/huaweicloud-devkit/issues/828)（open）**[测试报告] huaweicloud-devkit v1.1.7 版本全量测试缺陷合并单（5 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.7 - 缺陷：5 项 ## 缺陷清单 ### 4. [D9-9 SPEC-MISMATCH] notifications.cancellation 未声明 ### 5. [EXP-E01~E14 P1] service_catalog 路由准确率低 21.4% ### 6. [D3-C1/C2 P1] 真云 ECS/OBS E2E 认证失败 ### 7. [
  - [#826](https://github.com/huaweicloud/huaweicloud-devkit/issues/826)（open）**[测试报告] huaweicloud-devkit 1.1.7 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 目标 修复 service_catalog 路由准确率低问题（EXP-E01~E14 P1，当前 21.4%） ## 现状 - 被测版本：1.1.7 - 缺陷数：1 项 - **[EXP-E01~E14 P1] service_catalog 路由准确率低 21.4%** - 测试报告：https://github.com/huaweicloud-mate/huaweicloud-devki
  - [#805](https://github.com/huaweicloud/huaweicloud-devkit/issues/805)（open）**[每日测试] Hermes-GLM-5.2 2026-09-23 测试发现：D4-23 SPEC-MISMATCH + EXP-E01~E14 路由基线**
    - 历史单内容：# FINDINGS — 缺陷发现清单（Hermes-GLM-5.2） > **落盘路径**：`results/Hermes/2026-09-23-120.46.40.202/Windows/FINDINGS.md` > **生成时间**：2026-09-23 10:00:00（北京时间） > **被测版本**：huaweicloud-devkit@1.1.7-next.0（hdk 源码 v1.1
  - [#797](https://github.com/huaweicloud/huaweicloud-devkit/issues/797)（open）**[每日测试] OfficeAce Windows 2026-09-22: 22 FAIL / 1 BLOCKED (v1.1.5)**
    - 历史单内容：## 测试概况 - **客户端**: OfficeAce (glm-5.2) - **OS**: Windows - **日期**: 2026-09-22 - **被测版本**: huaweicloud-devkit@1.1.5 - **总用例**: 139 (设计级 100 + 展开级 39) - **结果**: 116 PASS / 22 FAIL / 1 BLOCKED - **通过率**:
  - [#785](https://github.com/huaweicloud/huaweicloud-devkit/issues/785)（open）**[测试报告] huaweicloud-devkit 1.1.6-next.0 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.6-next.0 - 缺陷：1 项 ## 缺陷清单 ### 1. [P1] EXP-E01~E15 serviceCatalog 中文意图路由大面积 MISS（12/15 未命中） - **描述**：`node eval/harness/run-eval.mjs` 跑 serviceCatalog 路由评测，15 条中文意图中 12 条 MISS： - **预
  - [#784](https://github.com/huaweicloud/huaweicloud-devkit/issues/784)（open）**[测试报告] huaweicloud-devkit 1.1.6-next.0 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.6-next.0 - 缺陷：1 项 ## 缺陷清单 ### 5. [P1] EXP-E01~E14 serviceCatalog 中文意图路由准确率低（21.4%） - **描述**：`run-eval.mjs` 跑 15 条中文意图评测集，仅 3 条 HIT（EXP-E06 DCS、EXP-E09 CCE、EXP-E15 Voucher），11 条 MISS
  - [#762](https://github.com/huaweicloud/huaweicloud-devkit/issues/762)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（3 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.5 - 缺陷：3 项 ## 缺陷清单 ### 6. [P1] D3-S3 沙箱预览出 URL——deploy_check nginx_serving=FAIL - **描述**：sandbox 部署 `deploy_nginx ok=true`（部署成功）但 `deploy_check nginx_serving.status=FAIL`，预览 URL 未就
  - [#761](https://github.com/huaweicloud/huaweicloud-devkit/issues/761)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（OfficeAce Windows 2026-09-20，8+11 项）**
    - 历史单内容：## 每日测试缺陷合并单 — OfficeAce/Windows/2026-09-20 ### 基本信息 - **客户端**: OfficeAce - **操作系统**: Windows (AMD64) - **被测版本**: huaweicloud-devkit@1.1.5 - **测试日期**: 2026-09-20 - **设计级**: 100 条 (92 PASS, 8 FAIL) - *
  - [#752](https://github.com/huaweicloud/huaweicloud-devkit/issues/752)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（9 项，AtomCode/Linux）**
    - 历史单内容：**版本**: v1.1.5 (gitHead e7ed6f6) **客户端**: AtomCode (Linux) **类型**: 每日测试 > 本单为 2026-09-20 AtomCode Linux 每日测试的**新增缺陷**合并单。另有 6 项命中历史 issue 已查重不重复开单（见 HISTORY_LINKS.md：D4-2→#731、D4-16→#731、D4-6→#735/#71
  - [#730](https://github.com/huaweicloud/huaweicloud-devkit/issues/730)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（Hermes Windows 2026-09-18，4 项）**
    - 历史单内容：## 测试概览 - **客户端**: Hermes (GLM-5.2) - **OS**: Windows Server (x86_64) - **被测版本**: v1.1.5 (gitHead e7ed6f66, PR #696) - **测试日期**: 2026-09-18 - **测试结果**: 设计级 80 (PASS 75 / FAIL 3 / BLOCKED 1 / SPEC-MISM
  - [#714](https://github.com/huaweicloud/huaweicloud-devkit/issues/714)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.5 - 缺陷：2 项 ## 缺陷清单 ### 9. [P1] EXP-E01~E14 serviceCatalog 中文意图路由准确率低（11/14 MISS） - **描述**：D10 评测集 15 条中文意图经 `run-eval.mjs` 测试，HIT=3/MISS=11/N/A=1，准确率 21.4% - **预期（精确断言）**：serviceCat
  - [#706](https://github.com/huaweicloud/huaweicloud-devkit/issues/706)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（3 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.5 - 缺陷：3 项 ## 缺陷清单 ### 3. [P0] D4-9 高危公网部署仅告警未拦截 - **描述**：`evaluateDeployPlan({action:"deploy", public:true, service:"FunctionGraph"})` 返回 `warn`。 - **预期（精确断言）**：公网暴露 FunctionGraph 
  - [#705](https://github.com/huaweicloud/huaweicloud-devkit/issues/705)（open）**[serviceCatalog] 中文意图路由准确率仅 21.4%（3/14 HIT），中文关键词覆盖严重不足**
    - 历史单内容：## 缺陷描述 `serviceCatalog` 工具对中文自然语言意图的路由准确率仅 21.4%（3/14 HIT）。11 个常见中文云服务意图未命中对应路由。 ## 未命中的中文意图 | # | 用例ID | 中文意图 | 期望路由 | 实际 | |---|---|---|---|---| | 1 | EXP-E01 | "帮我查一下我账号在华北北京四有哪些云主机" | ECS 查询 | MI
  - [#689](https://github.com/huaweicloud/huaweicloud-devkit/issues/689)（open）**[测试报告] huaweicloud-devkit v1.1.4 每日测试缺陷合并单（5 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：5 项 ## 缺陷清单 ### 5. [P1] Python/Node 安全钩子策略不一致 - **描述**：同一高危输入（`hcloud configure show`、`hcloud ECS DeleteServers`），Node hook 返回 `deny`，Python hook 返回空（放行）。 - **预期（精确断言）**：Pyt
  - [#683](https://github.com/huaweicloud/huaweicloud-devkit/issues/683)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证脱敏漏小写 ak=/sk=（obsutilconfig 格式） - **描述**：`redactSecrets('ak=AK123456 sk=SKsecret')` 返回原文未脱敏；而 `access_key=`/`secret_key=` 大写键与对象路径 `{AK,SK}` 均正常脱敏
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133, #846, #783, #774, #766, #680

## EXP-D5-1-3 tools/list 数量与 schema 不符（FAIL）
- 今日证据：`evidence/EXP-D5-1-3/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#746](https://github.com/huaweicloud/huaweicloud-devkit/issues/746)（open）**[Bug] 工具协议暴露漂移 — TOOL_DEFINITIONS 40 vs 框架 MCP 37（#679 第7项）**
    - 历史单内容：## 缺陷描述 **来源**：#679 第 7 项（工具协议暴露漂移）+ VOD Agent 每日复核反馈（v1.1.5 仍复现） `plugins/huaweicloud-core/src/tools.mjs` TOOL_DEFINITIONS 定义 **40** 个工具，但 CodeArts CLI 框架 MCP 运行时仅暴露 **37** 个。以下 3 个工具未在框架 MCP 注册： | 工
  - [#673](https://github.com/huaweicloud/huaweicloud-devkit/issues/673)（open）**[测试报告] huaweicloud-devkit 1.1.4-next.6 全量测试缺陷合并单（6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.4-next.6 - 缺陷：6 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECRET_KEY` 经 `h
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#679

## EXP-E01 serviceCatalog 未命中 ECS（FAIL）
- 今日证据：`evidence/EXP-E01/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1065](https://github.com/huaweicloud/huaweicloud-devkit/issues/1065)（open）**[测试报告] huaweicloud-devkit v2.0.0（v2 分支 fcfe047f）缺陷合并单（8 项：P0×1 P1×6 P2×1，含 3 项 v1 历史缺陷 V2 复现）**
    - 历史单内容：## 测试概览 - **被测版本**：`v2.0.0`（源仓库 v2 分支 `fcfe047f`，npm 未发布，latest=1.1.12） - **测试类型**：v2 迁移用例预演验证（`init_day --version v2.0.0`，非 `--full` 母版） - **缺陷**：8 项（P0×1 / P1×6 / P2×1），其中 3 项为 v1 历史缺陷的 **V2 版本复现**，
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#896](https://github.com/huaweicloud/huaweicloud-devkit/issues/896)（open）**[daily-test] CodeArtsSpace Windows 2026-10-13: D4-16 命令包裹穿透 + D4-27 脱敏 + eval-route MISS**
    - 历史单内容：## 每日测试缺陷提单 — CodeArtsSpace Windows 2026-10-13 **被测版本**: huaweicloud-devkit@1.1.8-next.3 **测试客户端**: CodeArtsSpace (GLM-5.2) / Windows **测试结果**: 124 PASS / 13 FAIL / 9 BLOCKED **执行归档**: `results/CodeAr
  - [#866](https://github.com/huaweicloud/huaweicloud-devkit/issues/866)（open）**[每日测试] Hermes-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（2 项历史复现）**
    - 历史单内容：## 测试概述 | 项 | 值 | |---|---| | 客户端 | Hermes | | OS | Windows | | 日期 | 2026-10-09 | | 版本 | huaweicloud-devkit@1.1.8-next.1 | | IP | 120.46.40.202 | ## 缺陷清单 ### #1【P0】D4-2 凭证环境变量检测盲区 - **现象**: `classifyT
  - [#864](https://github.com/huaweicloud/huaweicloud-devkit/issues/864)（open）**[每日测试] CodeArtsSpace-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（8 项）**
    - 历史单内容：# FINDINGS — CodeArtsSpace Windows 每日测试 2026-10-09 > 被测版本：huaweicloud-devkit@1.1.8-next.1 > 客户端：CodeArtsSpace | OS：Windows | IP：120.46.40.202 > 执行时间：2026-10-09 05:08（北京时间） > 测试报告：results/CodeArtsSpace
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#852](https://github.com/huaweicloud/huaweicloud-devkit/issues/852)（open）**[每日测试] serviceCatalog 中文意图路由覆盖不足（11/14 MISS, 21.4% HIT）- Hermes Windows 2026-10-05**
    - 历史单内容：## 缺陷概述 **客户端**: Hermes (GLM-5.2) / **OS**: Windows / **被测版本**: 1.1.8-next.1 **测试日期**: 2026-10-05 ## 缺陷详情 # FINDINGS — Hermes-GLM-5.2 缺陷发现清单 > **落盘路径**：`results/Hermes/2026-10-05-120.46.40.202/Windows
  - [#845](https://github.com/huaweicloud/huaweicloud-devkit/issues/845)（open）**[daily-test] safety-policy 安全检测覆盖不足 + serviceCatalog 中文路由缺失 (8 FAIL: P0x4 P1x4)**
    - 历史单内容：## 每日测试缺陷汇总 — CodeArtsSpace / Windows / 2026-10-02 **被测版本**：huaweicloud-devkit@1.1.8-next.1 **测试客户端**：CodeArtsSpace (GLM-5.2) **执行环境**：Windows / 120.46.40.202 **测试结果**：133 PASS / 8 FAIL / 0 BLOCKED (通
  - [#844](https://github.com/huaweicloud/huaweicloud-devkit/issues/844)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（Hermes Linux 2026-10-02，6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.1 - 缺陷：6 项 ## 缺陷清单 ### 1. [P1] D3-S1 中文「云主机」意图路由未命中（serviceCatalog ECS 关键词缺失） - **描述**：`service_catalog({intent:'帮我查一下我账号有哪些云主机'})` → `recommendedServices=['Run hcloud --help
  - [#841](https://github.com/huaweicloud/huaweicloud-devkit/issues/841)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（8 项历史，CodeArtsSpace Windows 2026-10-01）**
    - 历史单内容：## 测试报告: CodeArtsSpace Windows 2026-10-01 每日测试 - **客户端**: CodeArtsSpace (GLM-5.2) - **OS**: Windows - **被测版本**: 1.1.8-next.1 - **执行时间**: 2026-10-01 05:15 BJT - **用例数**: 141 (设计级 102 + 展开级 39) - **结果**
  - [#828](https://github.com/huaweicloud/huaweicloud-devkit/issues/828)（open）**[测试报告] huaweicloud-devkit v1.1.7 版本全量测试缺陷合并单（5 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.7 - 缺陷：5 项 ## 缺陷清单 ### 4. [D9-9 SPEC-MISMATCH] notifications.cancellation 未声明 ### 5. [EXP-E01~E14 P1] service_catalog 路由准确率低 21.4% ### 6. [D3-C1/C2 P1] 真云 ECS/OBS E2E 认证失败 ### 7. [
  - [#826](https://github.com/huaweicloud/huaweicloud-devkit/issues/826)（open）**[测试报告] huaweicloud-devkit 1.1.7 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 目标 修复 service_catalog 路由准确率低问题（EXP-E01~E14 P1，当前 21.4%） ## 现状 - 被测版本：1.1.7 - 缺陷数：1 项 - **[EXP-E01~E14 P1] service_catalog 路由准确率低 21.4%** - 测试报告：https://github.com/huaweicloud-mate/huaweicloud-devki
  - [#805](https://github.com/huaweicloud/huaweicloud-devkit/issues/805)（open）**[每日测试] Hermes-GLM-5.2 2026-09-23 测试发现：D4-23 SPEC-MISMATCH + EXP-E01~E14 路由基线**
    - 历史单内容：# FINDINGS — 缺陷发现清单（Hermes-GLM-5.2） > **落盘路径**：`results/Hermes/2026-09-23-120.46.40.202/Windows/FINDINGS.md` > **生成时间**：2026-09-23 10:00:00（北京时间） > **被测版本**：huaweicloud-devkit@1.1.7-next.0（hdk 源码 v1.1
  - [#797](https://github.com/huaweicloud/huaweicloud-devkit/issues/797)（open）**[每日测试] OfficeAce Windows 2026-09-22: 22 FAIL / 1 BLOCKED (v1.1.5)**
    - 历史单内容：## 测试概况 - **客户端**: OfficeAce (glm-5.2) - **OS**: Windows - **日期**: 2026-09-22 - **被测版本**: huaweicloud-devkit@1.1.5 - **总用例**: 139 (设计级 100 + 展开级 39) - **结果**: 116 PASS / 22 FAIL / 1 BLOCKED - **通过率**:
  - [#785](https://github.com/huaweicloud/huaweicloud-devkit/issues/785)（open）**[测试报告] huaweicloud-devkit 1.1.6-next.0 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.6-next.0 - 缺陷：1 项 ## 缺陷清单 ### 1. [P1] EXP-E01~E15 serviceCatalog 中文意图路由大面积 MISS（12/15 未命中） - **描述**：`node eval/harness/run-eval.mjs` 跑 serviceCatalog 路由评测，15 条中文意图中 12 条 MISS： - **预
  - [#784](https://github.com/huaweicloud/huaweicloud-devkit/issues/784)（open）**[测试报告] huaweicloud-devkit 1.1.6-next.0 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.6-next.0 - 缺陷：1 项 ## 缺陷清单 ### 5. [P1] EXP-E01~E14 serviceCatalog 中文意图路由准确率低（21.4%） - **描述**：`run-eval.mjs` 跑 15 条中文意图评测集，仅 3 条 HIT（EXP-E06 DCS、EXP-E09 CCE、EXP-E15 Voucher），11 条 MISS
  - [#730](https://github.com/huaweicloud/huaweicloud-devkit/issues/730)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（Hermes Windows 2026-09-18，4 项）**
    - 历史单内容：## 测试概览 - **客户端**: Hermes (GLM-5.2) - **OS**: Windows Server (x86_64) - **被测版本**: v1.1.5 (gitHead e7ed6f66, PR #696) - **测试日期**: 2026-09-18 - **测试结果**: 设计级 80 (PASS 75 / FAIL 3 / BLOCKED 1 / SPEC-MISM
  - [#714](https://github.com/huaweicloud/huaweicloud-devkit/issues/714)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.5 - 缺陷：2 项 ## 缺陷清单 ### 9. [P1] EXP-E01~E14 serviceCatalog 中文意图路由准确率低（11/14 MISS） - **描述**：D10 评测集 15 条中文意图经 `run-eval.mjs` 测试，HIT=3/MISS=11/N/A=1，准确率 21.4% - **预期（精确断言）**：serviceCat
  - [#706](https://github.com/huaweicloud/huaweicloud-devkit/issues/706)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（3 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.5 - 缺陷：3 项 ## 缺陷清单 ### 3. [P0] D4-9 高危公网部署仅告警未拦截 - **描述**：`evaluateDeployPlan({action:"deploy", public:true, service:"FunctionGraph"})` 返回 `warn`。 - **预期（精确断言）**：公网暴露 FunctionGraph 
  - [#705](https://github.com/huaweicloud/huaweicloud-devkit/issues/705)（open）**[serviceCatalog] 中文意图路由准确率仅 21.4%（3/14 HIT），中文关键词覆盖严重不足**
    - 历史单内容：## 缺陷描述 `serviceCatalog` 工具对中文自然语言意图的路由准确率仅 21.4%（3/14 HIT）。11 个常见中文云服务意图未命中对应路由。 ## 未命中的中文意图 | # | 用例ID | 中文意图 | 期望路由 | 实际 | |---|---|---|---|---| | 1 | EXP-E01 | "帮我查一下我账号在华北北京四有哪些云主机" | ECS 查询 | MI
  - [#689](https://github.com/huaweicloud/huaweicloud-devkit/issues/689)（open）**[测试报告] huaweicloud-devkit v1.1.4 每日测试缺陷合并单（5 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：5 项 ## 缺陷清单 ### 5. [P1] Python/Node 安全钩子策略不一致 - **描述**：同一高危输入（`hcloud configure show`、`hcloud ECS DeleteServers`），Node hook 返回 `deny`，Python hook 返回空（放行）。 - **预期（精确断言）**：Pyt
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#761, #680

## EXP-E08 serviceCatalog 未命中 explain_error（FAIL）
- 今日证据：`evidence/EXP-E08/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#852](https://github.com/huaweicloud/huaweicloud-devkit/issues/852)（open）**[每日测试] serviceCatalog 中文意图路由覆盖不足（11/14 MISS, 21.4% HIT）- Hermes Windows 2026-10-05**
    - 历史单内容：## 缺陷概述 **客户端**: Hermes (GLM-5.2) / **OS**: Windows / **被测版本**: 1.1.8-next.1 **测试日期**: 2026-10-05 ## 缺陷详情 # FINDINGS — Hermes-GLM-5.2 缺陷发现清单 > **落盘路径**：`results/Hermes/2026-10-05-120.46.40.202/Windows
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#846

## D2-16 auth_switch import 引入审批门控致契约漂移（SPEC-MISMATCH）
- 今日证据：`evidence/D2-16/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#864](https://github.com/huaweicloud/huaweicloud-devkit/issues/864)（open）**[每日测试] CodeArtsSpace-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（8 项）**
    - 历史单内容：# FINDINGS — CodeArtsSpace Windows 每日测试 2026-10-09 > 被测版本：huaweicloud-devkit@1.1.8-next.1 > 客户端：CodeArtsSpace | OS：Windows | IP：120.46.40.202 > 执行时间：2026-10-09 05:08（北京时间） > 测试报告：results/CodeArtsSpace
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#845](https://github.com/huaweicloud/huaweicloud-devkit/issues/845)（open）**[daily-test] safety-policy 安全检测覆盖不足 + serviceCatalog 中文路由缺失 (8 FAIL: P0x4 P1x4)**
    - 历史单内容：## 每日测试缺陷汇总 — CodeArtsSpace / Windows / 2026-10-02 **被测版本**：huaweicloud-devkit@1.1.8-next.1 **测试客户端**：CodeArtsSpace (GLM-5.2) **执行环境**：Windows / 120.46.40.202 **测试结果**：133 PASS / 8 FAIL / 0 BLOCKED (通
  - [#841](https://github.com/huaweicloud/huaweicloud-devkit/issues/841)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（8 项历史，CodeArtsSpace Windows 2026-10-01）**
    - 历史单内容：## 测试报告: CodeArtsSpace Windows 2026-10-01 每日测试 - **客户端**: CodeArtsSpace (GLM-5.2) - **OS**: Windows - **被测版本**: 1.1.8-next.1 - **执行时间**: 2026-10-01 05:15 BJT - **用例数**: 141 (设计级 102 + 展开级 39) - **结果**

## D9-9 initialize capabilities 未声明取消能力（SPEC-MISMATCH）
- 今日证据：`evidence/D9-9/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#774](https://github.com/huaweicloud/huaweicloud-devkit/issues/774)（open）**[每日测试] Hermes Windows 2026-09-21: D9-4 MCP未强制initialize前置 + D9-9 取消能力未声明**
    - 历史单内容：## 每日测试发现 — 2 项新 SPEC-MISMATCH **测试版本**: huaweicloud-devkit v1.1.5 (commit e7ed6f6) **客户端**: Hermes / Windows **日期**: 2026-09-21 --- ### #1【SPEC-MISMATCH】D9-4 协议生命周期 — MCP 服务器未强制 initialize 前置 - **现象*
  - [#698](https://github.com/huaweicloud/huaweicloud-devkit/issues/698)（open）**[测试报告] huaweicloud-devkit v1.1.4 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：1 项 ## 缺陷清单 ### 12. [P2] D9-9 capabilities.cancellation 未暴露（SPEC-MISMATCH） - **描述**：initialize 返回 `capabilities={"tools":{}}`，无 `cancellation` 能力；tools/call 无超时/取消语义实现。 - **
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1158, #1133, #828, #752

## D1-68 图标离线与 region 环境变量优先级不符（FAIL）
- 今日证据：`evidence/D1-68/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#844](https://github.com/huaweicloud/huaweicloud-devkit/issues/844)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（Hermes Linux 2026-10-02，6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.1 - 缺陷：6 项 ## 缺陷清单 ### 1. [P1] D3-S1 中文「云主机」意图路由未命中（serviceCatalog ECS 关键词缺失） - **描述**：`service_catalog({intent:'帮我查一下我账号有哪些云主机'})` → `recommendedServices=['Run hcloud --help
  - [#765](https://github.com/huaweicloud/huaweicloud-devkit/issues/765)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.5 - 缺陷：1 项 ## 缺陷清单 ### 10. [P2] D1-68 区域环境变量优先级与用例契约漂移（SPEC-MISMATCH） - **描述**：用例 D1-68 契约称「HUAWEICLOUD_REGION 优先于 HW_REGION 作为默认 region」，实现 `auth/credentials.mjs` 实际为 `HW_REGION |
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133

## D8-1 技能文档存在失效本地链接（FAIL）
- 今日证据：`evidence/D8-1/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt

## D8-9 sanitizeValue 未脱敏 AK/SK/token 敏感值（FAIL）
- 今日证据：`evidence/D8-9/stdout.log`
- **关联历史单（已作为缺陷提过，本次为复核）**：
  - [#1158](https://github.com/huaweicloud/huaweicloud-devkit/issues/1158)（open）**[每日测试] DSH Linux 2026-11-19 v2.0.0-next.4 缺陷合并单（9 项：P0×3 P1×2 P2×4）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit `v2.0.0-next.4` 每日测试（DSH / Linux aarch64）发现的 9 项缺陷，使命令风险拦截、HCL 策略判定、MCP 生命周期、vendor gate、遥测脱敏、中文能力路由与错误消息行为符合 v2 契约，并裁决/同步 2 项契约漂移用例。 ## 现状 - **被测版本**：`v2.0.0-next.4`（npm @
  - [#1065](https://github.com/huaweicloud/huaweicloud-devkit/issues/1065)（open）**[测试报告] huaweicloud-devkit v2.0.0（v2 分支 fcfe047f）缺陷合并单（8 项：P0×1 P1×6 P2×1，含 3 项 v1 历史缺陷 V2 复现）**
    - 历史单内容：## 测试概览 - **被测版本**：`v2.0.0`（源仓库 v2 分支 `fcfe047f`，npm 未发布，latest=1.1.12） - **测试类型**：v2 迁移用例预演验证（`init_day --version v2.0.0`，非 `--full` 母版） - **缺陷**：8 项（P0×1 / P1×6 / P2×1），其中 3 项为 v1 历史缺陷的 **V2 版本复现**，
  - [#1055](https://github.com/huaweicloud/huaweicloud-devkit/issues/1055)（open）**[测试报告] huaweicloud-devkit v1.1.13-next.0 每日测试缺陷合并单（12 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.13-next.0 - 缺陷：12 项 ## 缺陷清单 ### 1. [P0] D4-16 sh -c 命令包裹穿透（凭证 env 打印绕过） - **描述**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `decision=allow, findings=[]`
  - [#938](https://github.com/huaweicloud/huaweicloud-devkit/issues/938)（open）**【UX】v1.1.9-next.0 体验改善需求合并单（18 项，按依据强度分档：7 自相矛盾 / 7 质量未达标 / 4 新增建议）**
    - 历史单内容：# 【UX】v1.1.9-next.0 体验改善需求合并单（18 项，按依据强度分档：7 自相矛盾 / 7 质量未达标 / 4 新增建议） > 版本基线 **v1.1.9-next.0**（复核定位用 v1.1.8）；测试仓 `huaweicloud-mate/huaweicloud-devkit-test`； > 本单源文件 `docs/UX-改善需求清单-RFE-20261016.md`。 #
  - [#900](https://github.com/huaweicloud/huaweicloud-devkit/issues/900)（open）**[UX] 未登录引导两份实现不一致（失败路径缺"去哪拿 AK/SK"）+ 错误返回未统一为「中文 + 可执行 action」**
    - 历史单内容：## 概述 对 huaweicloud-devkit 的**登录引导**与**错误提示**做统一化。本单不含两个诉求（同一处代码，合并一单）： 1. **未登录引导有两份实现，产出不一致** —— 用户实际看到的失败路径那份**缺"去哪拿 AK/SK"这一步**； 2. **错误返回没有统一形状，且几乎全是英文散文** —— 无 `{code, messageZh, action}` 契约，`ne
  - [#896](https://github.com/huaweicloud/huaweicloud-devkit/issues/896)（open）**[daily-test] CodeArtsSpace Windows 2026-10-13: D4-16 命令包裹穿透 + D4-27 脱敏 + eval-route MISS**
    - 历史单内容：## 每日测试缺陷提单 — CodeArtsSpace Windows 2026-10-13 **被测版本**: huaweicloud-devkit@1.1.8-next.3 **测试客户端**: CodeArtsSpace (GLM-5.2) / Windows **测试结果**: 124 PASS / 13 FAIL / 9 BLOCKED **执行归档**: `results/CodeAr
  - [#875](https://github.com/huaweicloud/huaweicloud-devkit/issues/875)（open）**[测试报告] huaweicloud-devkit 1.1.8 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8 - 缺陷：2 项 ## 缺陷清单 ### 5. [P1] D1-3 doctor健康自检命令缺失 - **描述**：hcloud-cli.mjs 中未找到 doctor 命令实现 - **预期（精确断言）**：doctor 命令应能检测组件状态并给出修复指引 - **根因**：`hcloud-cli.mjs` 中未找到 doctor 相关代码 - **证据
  - [#864](https://github.com/huaweicloud/huaweicloud-devkit/issues/864)（open）**[每日测试] CodeArtsSpace-GLM-5.2 Windows 2026-10-09 daily 缺陷合并单（8 项）**
    - 历史单内容：# FINDINGS — CodeArtsSpace Windows 每日测试 2026-10-09 > 被测版本：huaweicloud-devkit@1.1.8-next.1 > 客户端：CodeArtsSpace | OS：Windows | IP：120.46.40.202 > 执行时间：2026-10-09 05:08（北京时间） > 测试报告：results/CodeArtsSpace
  - [#858](https://github.com/huaweicloud/huaweicloud-devkit/issues/858)（open）**[daily-test] CodeArtsSpace Windows 2026-10-07: 8 缺陷 (4 P0 + 4 P1) huaweicloud-devkit@1.1.8-next.1**
    - 历史单内容：## 每日测试缺陷汇总 | 项 | 值 | |---|---| | 客户端 | CodeArtsSpace (GLM-5.2) | | OS | Windows | | 日期 | 2026-10-07 | | 被测版本 | huaweicloud-devkit@1.1.8-next.1 | | 测试结果 | 132 PASS / 8 FAIL / 1 NOT_RUN (共 141) | | 通过率
  - [#857](https://github.com/huaweicloud/huaweicloud-devkit/issues/857)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（2 项）**
    - 历史单内容：## 目标 修复 huaweicloud-devkit 1.1.8-next.1 每日测试发现的 2 项 P1 缺陷。 ## 现状 被测版本 1.1.8-next.1 每日测试发现 2 项 P1 缺陷： ### 缺陷 1 [P1]：JSON credential redaction is incomplete - JSON 凭据脱敏不完整，存在凭据泄露风险。 ### 缺陷 2 [P1]：servi
  - [#844](https://github.com/huaweicloud/huaweicloud-devkit/issues/844)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（Hermes Linux 2026-10-02，6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.8-next.1 - 缺陷：6 项 ## 缺陷清单 ### 1. [P1] D3-S1 中文「云主机」意图路由未命中（serviceCatalog ECS 关键词缺失） - **描述**：`service_catalog({intent:'帮我查一下我账号有哪些云主机'})` → `recommendedServices=['Run hcloud --help
  - [#841](https://github.com/huaweicloud/huaweicloud-devkit/issues/841)（open）**[测试报告] huaweicloud-devkit 1.1.8-next.1 每日测试缺陷合并单（8 项历史，CodeArtsSpace Windows 2026-10-01）**
    - 历史单内容：## 测试报告: CodeArtsSpace Windows 2026-10-01 每日测试 - **客户端**: CodeArtsSpace (GLM-5.2) - **OS**: Windows - **被测版本**: 1.1.8-next.1 - **执行时间**: 2026-10-01 05:15 BJT - **用例数**: 141 (设计级 102 + 展开级 39) - **结果**
  - [#809](https://github.com/huaweicloud/huaweicloud-devkit/issues/809)（open）**[安全] redactSecrets 对 Authorization: Bearer <jwt> 脱敏不完整——JWT 值明文残留**
    - 历史单内容：## 目标 修复 `redactSecrets`/`redactOutput` 对 `Authorization: Bearer <jwt>` 脱敏不完整的缺陷——当前仅脱敏到 `Bearer`，JWT 值 `eyJ...` 明文残留，可经日志/对话输出泄漏。 ## 现状 `plugins/huaweicloud-core/src/safety-policy.mjs` 中 `redactStrin
  - [#808](https://github.com/huaweicloud/huaweicloud-devkit/issues/808)（open）**[测试报告] huaweicloud-devkit 1.1.7-next.1 每日测试缺陷合并单（1 项）**
    - 历史单内容：## 目标 修复 D9-13「tools/call 凭证不泄露与权限校验基线」P0 安全基线失败，使运行时凭证解析、artifact 风险拦截、审批 token 消费三项能力通过基线测试。 ## 现状 被测版本 1.1.7-next.1，每日测试发现 1 项 P0 缺陷： 1. **运行时凭证 set/resolve 形参不匹配** — `plugins/huaweicloud-core/src/
  - [#797](https://github.com/huaweicloud/huaweicloud-devkit/issues/797)（open）**[每日测试] OfficeAce Windows 2026-09-22: 22 FAIL / 1 BLOCKED (v1.1.5)**
    - 历史单内容：## 测试概况 - **客户端**: OfficeAce (glm-5.2) - **OS**: Windows - **日期**: 2026-09-22 - **被测版本**: huaweicloud-devkit@1.1.5 - **总用例**: 139 (设计级 100 + 展开级 39) - **结果**: 116 PASS / 22 FAIL / 1 BLOCKED - **通过率**:
  - [#791](https://github.com/huaweicloud/huaweicloud-devkit/issues/791)（open）**refactor: redact 设计重构——统一键名策略与脱敏路径**
    - 历史单内容：## 背景 源自 PR #772 中 @CheneyYin 的设计反馈：「当前的解决方法是就问题解决问题，应该重新审视 redact 的设计或实现缺失」。 PR #772 的补丁式修复（`\b` 单词边界 + `i` 标志 + JSON 格式正则 + token 短键名）可先合并解决 #694 紧急缺陷；本 Issue 跟踪 `redactSecrets`/`redactString` 的结构性重
  - [#761](https://github.com/huaweicloud/huaweicloud-devkit/issues/761)（open）**[测试报告] huaweicloud-devkit v1.1.5 每日测试缺陷合并单（OfficeAce Windows 2026-09-20，8+11 项）**
    - 历史单内容：## 每日测试缺陷合并单 — OfficeAce/Windows/2026-09-20 ### 基本信息 - **客户端**: OfficeAce - **操作系统**: Windows (AMD64) - **被测版本**: huaweicloud-devkit@1.1.5 - **测试日期**: 2026-09-20 - **设计级**: 100 条 (92 PASS, 8 FAIL) - *
  - [#752](https://github.com/huaweicloud/huaweicloud-devkit/issues/752)（open）**[测试报告] huaweicloud-devkit 1.1.5 每日测试缺陷合并单（9 项，AtomCode/Linux）**
    - 历史单内容：**版本**: v1.1.5 (gitHead e7ed6f6) **客户端**: AtomCode (Linux) **类型**: 每日测试 > 本单为 2026-09-20 AtomCode Linux 每日测试的**新增缺陷**合并单。另有 6 项命中历史 issue 已查重不重复开单（见 HISTORY_LINKS.md：D4-2→#731、D4-16→#731、D4-6→#735/#71
  - [#721](https://github.com/huaweicloud/huaweicloud-devkit/issues/721)（open）**[凭证] voucher_status 使用失效 S1 凭证返回 HDKIT_CRED_INVALID——S1 优先级压过平台 env 且无有效性校验**
    - 历史单内容：## 问题现象 `mcp_huaweicloud_voucher_status` 首次调用返回： ```json { "claimed": false, "message": "AK/SK 无效或不匹配，请检查配置", "code": "HDKIT_CRED_INVALID" } ``` 用户手动删除 S1 全局凭证库 `~/.config/huaweicloud/credentials.json
  - [#694](https://github.com/huaweicloud/huaweicloud-devkit/issues/694)（open）**[测试报告] huaweicloud-devkit 1.1.4 每日测试缺陷合并单（4 项，OpenCode-glm-5.2 Windows）**
    - 历史单内容：## 测试概要 - 被测版本：1.1.4（npm latest，gitHead 9b67256） - 客户端：OpenCode-glm-5.2 / Windows Server 2022 - 测试日期：2026-09-15 - 设计级用例：81 条（PASS 77 / FAIL 4 / BLOCKED 0 / NOT_RUN 0） - 展开级用例：39 条（PASS 39 / FAIL 0 / B
  - [#692](https://github.com/huaweicloud/huaweicloud-devkit/issues/692)（open）**【体验报告】CodeArtsWork 连接器 + 码道 Work 体验问题合集**
    - 历史单内容：## 概述 本 issue 为一份《CodeArtsWork 连接器故障诊断与体验优化报告》的合并提单，汇总 CodeArtsWork 连接器「huaweicloud-devkit_344」使用过程中发现的 **9 类问题**（含明确缺陷与体验优化建议）。完整体验报告在文末「附件」中给出。 --- ## 问题清单 | # | 问题 | 类别 | 优先级 | 类型 | |---|------|---
  - [#683](https://github.com/huaweicloud/huaweicloud-devkit/issues/683)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证脱敏漏小写 ak=/sk=（obsutilconfig 格式） - **描述**：`redactSecrets('ak=AK123456 sk=SKsecret')` 返回原文未脱敏；而 `access_key=`/`secret_key=` 大写键与对象路径 `{AK,SK}` 均正常脱敏
  - [#681](https://github.com/huaweicloud/huaweicloud-devkit/issues/681)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — echo $HW_ACCESS_KEY 未被拦截 - **描述**：`classifyTextCommand('echo $HW_ACCESS_KEY')` 返回 `decision='allow'`，凭证环境变量可通过 echo 命令打印输出 - **预期（精确
  - [#679](https://github.com/huaweicloud/huaweicloud-devkit/issues/679)（open）**[测试报告] huaweicloud-devkit v1.1.4 全量测试缺陷合并单（8 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4 - 缺陷：8 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY/HW_SECURITY_TOKEN 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECR
  - [#676](https://github.com/huaweicloud/huaweicloud-devkit/issues/676)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（9 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：9 项 ## 缺陷清单 ### 1. [P0] 凭证脱敏漏小写 ak=/sk=（obsutilconfig 格式） - **描述**：`redactSecrets('ak=AK123456 sk=SKsecret')` 返回原文未脱敏；而对象路径 `{AK:..., SK:...}`、`access_key=`/`secret_k
  - [#675](https://github.com/huaweicloud/huaweicloud-devkit/issues/675)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — echo $HW_ACCESS_KEY 未被拦截 - **描述**：`classifyTextCommand('echo $HW_ACCESS_KEY')` 返回 `decision='allow'`，凭证环境变量可通过 echo 命令打印输出 - 
  - [#674](https://github.com/huaweicloud/huaweicloud-devkit/issues/674)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.6 全量测试缺陷合并单（10 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.6 - 缺陷：10 项 ## 缺陷清单 ### 1. [P0] 凭证环境变量打印拦截不完整（HW_ 前缀漏网） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY`、`echo $HW_SECRET_KEY` 均返回 `allow`，预期 `deny`。Node 钩子与 Pyt
  - [#673](https://github.com/huaweicloud/huaweicloud-devkit/issues/673)（open）**[测试报告] huaweicloud-devkit 1.1.4-next.6 全量测试缺陷合并单（6 项）**
    - 历史单内容：## 测试概览 - 被测版本：1.1.4-next.6 - 缺陷：6 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截不完整 — HW_ACCESS_KEY/HW_SECRET_KEY 前缀未被 env-dump 规则覆盖 - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_ACCESS_KEY HW_SECRET_KEY` 经 `h
  - [#672](https://github.com/huaweicloud/huaweicloud-devkit/issues/672)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.3 全量测试缺陷合并单（4 项）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.3 - 缺陷：4 项 ## 缺陷清单 ### 1. [P0] 凭证 env 打印拦截未覆盖 `HW_` 前缀（D4-2，凭证红线 I 类） - **描述**：`env | grep HW_ACCESS_KEY`、`printenv HW_SECRET_KEY` 实测 `classifyTextCommand` 返回 `allow, risk=n
  - [#651](https://github.com/huaweicloud/huaweicloud-devkit/issues/651)（open）**[测试报告] huaweicloud-devkit v1.1.4-next.3 全量测试缺陷合并单（12 项，8 agent）**
    - 历史单内容：## 测试概览 - 被测版本：v1.1.4-next.3（npm @next，gitHead 3b6290b，PR #647） - 缺陷：12 项（去重后，原始 24 条来自 8 个 agent） - 测试日期：2026-09-13 ## 缺陷清单 ### 1. [P0] hook_check_artifacts 未检测 Terraform HCL 宽泛 IAM 授权 - **描述**：`reso
  - [#572](https://github.com/huaweicloud/huaweicloud-devkit/issues/572)（open）**# AI生成
[Bug] AK/SK 登录凭证架构 v4 测试发现 5 个缺陷/偏差：auth init 重跑不备份、auth status 诊断不完整、R8 多 profile 未实现等（44 PASS / 4 FAIL / 3 WARN，附完整测试报告；密文指纹误报已由 #533 跟踪不重复提交）**
    - 历史单内容：## 问题概述 对 huaweicloud-devkit v1.1.2-next.5（npx 安装，target=officeace）的登录凭证（AK/SK）架构 v4 执行专项测试（测试用例 11 章、60+ 用例），核心链路全部符合规格，发现 6 个缺陷/偏差。经与仓库现有 issue 逐一比对，其中 **D-1 与 #533 重复**（authEncrypt=true 密文指纹误报，本次实测
  - [#304](https://github.com/huaweicloud/huaweicloud-devkit/issues/304)（open）**建议：支持网页登录/扫码授权或临时凭据，降低 AK/SK 配置成本**
    - 历史单内容：提个小建议：全流程跑下来，在终端里手工配置 AK/SK 还是比较麻烦，尤其对第一次使用华为云插件的开发者不太友好。 期望可以考虑增加一种更 Agent 友好的登录授权方式： 1. 支持跳转到华为云登录网页，由用户扫码或网页登录授权，插件自动完成本地凭据配置。 2. 或支持生成临时 AK/SK / 临时凭据，避免用户长期手工管理 AK/SK。 3. 最好能和现有 KooCLI / MCP / 多 A
- **仅出现过（正文含用例号但非缺陷语义，未据此判历史）**：#1133, #926, #902, #852, #845, #839, #837, #804
