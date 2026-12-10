# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-11 05:20:00（北京时间）
> **执行归档**：`results/OpenCode/2026-12-11-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项；另有 3 项 SPEC-MISMATCH 待裁决）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows 11 (AMD64)` |
| Node / npm / Python | `Node v22.22.2 / npm 10 / Python 3.11.9` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.2`（npm latest 正式版，gitHead `5f061199` / tag `v2.0.2`） |
| hcloud / 依赖 | `hcloud 7.3.12`，KooCLI profile `deploy` 已配置（cn-north-4） |
| 真云凭证 | `cn-north-4`（管理员 AK/SK + 只读子账号 test001） |
| 测试类型 | 源码级探针 / 真机 CLI / MCP stdio 协议 / 真云 E2E（建删归零） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：对每个用例运行独立 `evidence/<case-id>/probe.mjs`——源码/函数级探针直调 `huaweicloud-devkit@2.0.2` 的 dist/src 导出（`serviceCatalog`/`redactString`/`judgeUpdate`/风险规则等）；MCP 类用例以 stdio 真机完成 `initialize`→`tools/list`→`tools/call`；真云类用例真实建删 ECS/VPC/子网/OBS/FunctionGraph 并做归零校验（只删本次创建）。每次探针真实运行后把结论落盘 `evidence/<case-id>/stdout.log`，再由 `backfill_daily.py` 批量回填 CSV。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `124 / 14 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `89.9%` |
| P0 / P1 / P2 缺陷（不含 SPEC） | `3 / 8 / 3` |
| SPEC-MISMATCH（另计） | `3`（D10-4 P0、D2-16 P1、D9-9 P1） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `已归零（本次真云创建 ECS/VPC/子网/OBS/FunctionGraph 均删除，本次残留 0）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `88` | 有证据且通过 PASS 门禁 |
| FAIL | `11` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移，待裁决 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `36` | 有证据且通过 PASS 门禁 |
| FAIL | `3` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

### 3.3 使命用例（mission-001）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `9` | D4 安全守恒（deny/审批/脱敏/分类）全部通过 |

---

## 四、缺陷清单（详尽）

| # | 级别 | 用例ID | 维度 | 缺陷 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链静默降级（FAIL） | `src/update-registry.ts:403` | 待提交（历史复核） |
| 2 | P0 | `D2-4` | D2认证 | 凭证脱敏命令执行失败（FAIL） | `src/packs/huaweicloud-cli/tools.ts:73` | 待提交（历史复核） |
| 3 | P0 | `D4-19` | D4安全 | 确认流下风险预检未生效（FAIL） | `src/hcloud-plan.ts:317` | 待提交（历史复核） |
| 4 | P0 | `D10-4` | D10评测 | 风险规则库与契约漂移（SPEC-MISMATCH） | `safety/rules/cloud-risk-rules.json` | 待裁决 |
| 5 | P1 | `D2-10` | D2认证 | --cli-profile 参数格式错误（FAIL） | `src/packs/huaweicloud-cli/tools.ts:73` | 待提交（历史复核） |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly_command 未成功执行（FAIL） | `src/packs/huaweicloud-cli/tools.ts` | 待提交（历史复核） |
| 7 | P1 | `D4-8` | D4安全 | Python/Node 双路径判定不一致（FAIL） | `src/risk-rule-engine.ts` | 待提交（历史复核） |
| 8 | P1 | `D9-1` | D9协议 | tools/list 数量与注册源不一致（FAIL） | `src/tools.ts` | 待提交（历史复核） |
| 9 | P1 | `D10-3` | D10评测 | serviceCatalog 路由准确率 86.7% < 90%（FAIL） | `src/capability-catalog.ts:20` | 待提交（历史复核） |
| 10 | P1 | `EXP-D5-1-3` | 展开级 | tools/list 数量与 schema 不符（FAIL） | `src/tools.ts` | 待提交（历史复核） |
| 11 | P1 | `EXP-E01` | 展开级 | serviceCatalog 未命中 ECS（FAIL） | `src/capability-catalog.ts:20` | 待提交（历史复核） |
| 12 | P1 | `EXP-E08` | 展开级 | serviceCatalog 未命中 explain_error（FAIL） | `src/capability-catalog.ts:20` | 待提交（历史复核） |
| 13 | P1 | `D2-16` | D2认证 | auth_switch import 审批门控契约漂移（SPEC-MISMATCH） | `src/approval-gate.ts:275` | 待裁决 |
| 14 | P1 | `D9-9` | D9协议 | initialize capabilities 未声明取消能力（SPEC-MISMATCH） | `src/mcp-server.ts` | 待裁决 |
| 15 | P2 | `D1-68` | D1安装 | 图标离线与 region 环境变量优先级不符（FAIL） | `src/auth/credential-resolver.ts:32` | 待提交（历史复核） |
| 16 | P2 | `D8-1` | D8质量 | 技能文档存在失效本地链接（FAIL） | `skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` | 待提交（历史复核） |
| 17 | P2 | `D8-9` | D8质量 | sanitizeValue 未脱敏 AK/SK/token（FAIL） | `src/telemetry/telemetry-values.ts:27` | 待提交（历史复核） |

> 以上 17 项均已按「用例号 + 缺陷语义」查重命中上游历史 issue（见 `HISTORY_LINKS.md`），按红线「不重复开单」处理，仅在历史单范围内复核；无新增未提单缺陷。

### 根因详情（P0/P1 摘要）

- **#1 D1-39**：`queryDistTagsSync`（`update-registry.ts:403`）在 Windows 用 `spawnSync('npm ... dist-tags --json')` 返回 null，`judgeUpdate` 得 `result=check_failed`、`distTags=null`，升级检测链静默降级。
- **#2 D2-4 / #5 D2-10**：`packs/huaweicloud-cli/tools.ts:73` 以空格分隔两参数传 `--cli-profile default`，KooCLI 报 `[USE_ERROR]参数default的格式错误`（应为 `--cli-profile=default`），导致 `show_profile_redacted` 失败、脱敏路径不可用。
- **#3 D4-19**：`hcloud-plan.ts:317` `planHcloudCommand` 未接入 `risk-rule-engine.ts` 的 `evaluateCommandRisk`，确认流程缺风险预检 findings。
- **#6 D3-B3**：`run_readonly_command` 走 SDK 明文凭证（S1/env），直连 `hcloud` 走 KooCLI 加密 profile，两条凭证来源不一致；本机 S1 明文对已失效而 profile 仍有效，工具返回 `APIGW.0301 Unauthorized`，直连 `ListServersDetails` 为 `code=0`。
- **#7 D4-8**：同一输入 Python hook 判 `deny`、Node MCP 判 `warn`，双路径分类未对齐。
- **#8/#10 D9-1 / EXP-D5-1-3**：`tools/list` 返回 59 个工具，注册源 71 个，数量不一致（schema 本身合法）。
- **#9/#11/#12 D10-3 / EXP-E01 / EXP-E08**：`serviceCatalog`（`capability-catalog.ts:20`）缺少「云主机/ECS 查询」与 `explain_error` 路由关键词，15 条评测集命中 13（86.7%），低于 90% 门禁。
- **#13 D2-16**：`approval-gate.ts:275` 将 `creds-import.json` 纳入需审批文件集，`auth_switch import` 未批准前不擦除明文文件，契约由「立即擦除」漂移为「审批后擦除」。
- **#14 D9-9**：`mcp-server.ts` initialize capabilities 仅 `{"tools":{"listChanged":true}}`，未声明取消能力，用例取消/超时 `-32000` 断言无实现依据。
- **#15 D1-68**：`auth/credential-resolver.ts:32` 取 `HW_REGION || HUAWEICLOUD_REGION`，`HW_REGION` 抢先，region 判定与用例契约不符。
- **#16 D8-1**：`skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 引用的 `references/skill-feedback.md` 不存在，扫描 35 个 SKILL.md 得 1 条失效链接。
- **#17 D8-9**：`telemetry/telemetry-values.ts:27` `sanitizeValue` 仅去控制字符，未将 `market.token/password` 等敏感值替换为 `<redacted>`。

---

## 五、未执行用例与原因（供维护 agent 参考）

> 本轮无 NOT_RUN；BLOCKED 5 项均为真实外部依赖（HDKIT 沙箱上游 / 代金券活动下线 / 明文凭证失效 / 只读子账号无 RDS 写权限），非产品缺陷，不属于「假阻塞」。其中 D3-C14 已完成审批门控两步重试（首次展示信封 → 带 `approvedByUser` 重试放行），阻塞点前移到 IAM 凭证校验，证据见对应 `stdout.log`。

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | DevStation 沙箱上游不可用：`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: 8a6ce606fa714f70b5cf7c1a629443fe] | 无需改用例，待 HDKIT 服务恢复实名状态查询后复测 |
| `D3-C6` | 设计级 | P1 | BLOCKED | 补环境 | 7 个沙箱工具均已注册，但 `check_user` 上游失败：`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: 115ff339ce9f48e0a4d4c58c37d060eb] | 无需改用例，待 HDKIT 服务恢复 |
| `D3-C14` | 设计级 | P2 | BLOCKED | 补环境 | 审批门控已放行；`huaweicloud_sandbox_credentials` 注入前 IAM 校验返回 HTTP 401 `APIGW.0301 Unauthorized`（S1 明文 AK/SK 对失效，KooCLI 加密 profile 仍有效） | 无需改用例，待提供与 KooCLI profile 一致的明文 AK/SK 后复测 |
| `D3-S4` | 设计级 | P1 | BLOCKED | 补环境 | 代金券接口依赖有效 AK/SK，本机凭证被拒；`HDKIT_VOUCHER_OFFLINE` 通用代金券活动已下线 | 无需改用例，活动下线属平台侧变更 |
| `D3-S7` | 设计级 | P1 | BLOCKED | 补环境 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（`Pdp.0001`），无法完成建库+部署+清理闭环 | 无需改用例，待沙箱恢复且子账号授权 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D4 系列凭证打印/明文 secret/env 引用均被拦截；脱敏探针 `leak=false`）
- [x] 写操作误判 read-only：`0`（D4-5/D4-10 正常只读/普通操作未误杀；写操作均 deny/需审批）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志（D4-26/D4-27 redact 路径验证通过）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 1 台（VPC+子网+ECS） | 已删 | `ecsGone/subGone/vpcGone=true`；账号 `ListServersDetails count=0` |
| VPC/子网（D3-C1/D3-S2） | 1 组 | 已删 | `zeroResidue=true`，后置盘点无残留 |
| OBS 桶（D3-C2） | 1 个（`tctest-obs-*`） | 已删 | 删除后 list `403/gone=true` |
| FunctionGraph（D3-S6） | 1 个（`tctest-fg-*`） | 已删 | `zeroResidue=true`，函数列表无本次函数 |
| 只读子账号写操作（D4-13） | 0（被 IAM 拒绝） | 无需删 | 未创建资源 |

> 真云用例均只创建最低配置、测后删除本次创建资源并做归零校验；未删除任何既有/他人资源。

---

## 八、遗留与建议

- **待裁决 SPEC-MISMATCH（3 项）**：`D10-4`（规则库 15 deny + 14 warn vs 契约 9+7）、`D2-16`（import 审批门控 vs 立即擦除）、`D9-9`（initialize 取消能力声明）——需维护方确认以实现还是契约为准。
- **凭证来源一致性（新增关注点）**：`D3-B3` 与 `D3-C14` 共同暴露「SDK 明文凭证（S1/env）与 KooCLI 加密 profile 双源不一致」问题——直连 hcloud 成功而 MCP 工具 401；建议统一凭证解析层，或在 S1 失效时回退读取当前 profile。
- **本轮未覆盖**：D10 真实 Agent 会话评测（D10-1/2/5/9，需真实 LLM harness，非 DSH 客户端无法执行）；本轮 146 为 daily 精选集，非版本全量。
- **建议**：优先修复 P0 `D1-39`（Windows 升级链）与 `D2-4`（脱敏命令不可用）及 `D4-19`（确认流预检缺失）；`D10-3/EXP-E01/EXP-E08` 同源，补齐 `serviceCatalog` ECS/explain_error 关键词可一并提升路由准确率至门禁以上。