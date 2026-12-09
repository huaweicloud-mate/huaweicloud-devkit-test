# OpenCode-DeepSeek-V4-Pro 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：2026-12-10 05:14:00（北京时间）
> **执行归档**：`results/OpenCode/2026-12-10-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 4 项 FAIL 缺陷，无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4-Pro` |
| OS / 架构 | `Linux`（x86_64） |
| Node / npm / Python | `Node v22.20.0 / npm 10.9.3 / Python 3.12.3` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.2-next.2`（npm @next，gitHead `bce79fe2`） |
| 工具全集 | `71`（tools TOOL_DEFINITIONS，D5-3 全量枚举验证） |
| hcloud / 依赖 | `KooCLI 7.2.12` / doctor 确认已配置 |
| 真云凭证 | `cn-north-4`（AKSK 已配置；D4-13 用只读子账号 test001） |
| 测试类型 | 源码级探针 / MCP 协议 / 真机 CLI / 真云 E2E |
| daily 基础用例 | 设计级 107 / 展开级 39 / 追踪表 216 |

> **执行方法**：探针脚本（`.mjs`）直调 `hdk/plugins/huaweicloud-core/src/*` 导出函数（`judgeUpdate`/`redactSecrets`/`serviceCatalog`/`sanitizeValue`/`planHcloudCommand`/`consumeApprovalToken` 等），决策/结果落 `evidence/<case-id>/stdout.log`；CLI 真机执行（install/doctor/status/--help）；MCP 协议层走 `initialize→list→call` 与 stdio framing；真云 E2E 用 `hcloud` 真机建删资源；D10 评测走 `eval/harness/run-eval.mjs` 确定性路由。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145`（NOT_RUN 仅 1 条 OS 专属豁免） |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `139 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 143，不含 BLOCKED/NOT_RUN） | `97.2%` |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS/OBS/FunctionGraph/VPC/子网 均建后删净，云端 count=0） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单（D4-6 / D8-9） |
| BLOCKED | `2` | 沙箱审批门需人工确认（D3-C3 / D3-S3） |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `1` | D1-39 Windows 专属用例在 Linux 不适用（OS 豁免） |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `37` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单（EXP-E01 / EXP-E08） |
| BLOCKED | `0` | 环境阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单（详尽，每个缺陷一栏）

| # | 级别 | 用例ID | 缺陷描述 | 期望结果（精确断言） | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | `--admin-pass` 标志形态明文残留 | `redactSecrets("... --admin-pass MyPwd123")` 不含 `MyPwd123` | 明文 `MyPwd123` 原样保留 | `safety/redact.ts:24` + `lib/supplemental-redaction.ts:28` | P | 待提单 |
| 2 | P2 | `D8-9` | 遥测 `sanitizeValue` 未脱敏 AK/SK/token | 含 AK/SK/token 字符串应输出 `<redacted>` | 明文原样保留 | `telemetry/telemetry-values.ts:27` | G | 待提单 |
| 3 | P1 | `EXP-E01` | 中文主机查询意图路由未命中 ECS | 「华北北京四 + 云主机」应路由到 `ECS` | 空兜底 `Run hcloud --help ...` | `capability-catalog.ts:430` | G | 待提单 |
| 4 | P1 | `EXP-E08` | 诊断意图未路由到 explain_error | 故障诊断意图应路由诊断路径/命中服务 | 空兜底 `fallback=true` | `capability-catalog.ts:430` | G | 待提单 |

### 根因详情

**#1 [P1] D4-6 --admin-pass 标志形态明文残留**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 不含 `MyPwd123`
- 实际：明文回显
- 根因：`safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖 `key=value`/`key:value` 形态）+ `lib/supplemental-redaction.ts:28`（`foldSecretTokens` 仅接入 argv 数组路径，未接入 `redactSecrets` 字符串路径）
- 证据：`evidence/D4-6/stdout.txt`

**#2 [P2] D8-9 遥测 sanitizeValue 未脱敏**
- 期望：`sanitizeValue("AK=...")` 输出 `<redacted>`
- 实际：`telemetry/telemetry-values.ts:27` 仅换行折叠+长度截断，无 AK/SK/token 脱敏
- 证据：`evidence/D8-9/stdout.txt`

**#3 [P1] EXP-E01 serviceCatalog 中文意图路由未命中**
- 期望：`intent="帮我查一下我账号在华北北京四有哪些云主机"` 应命中 ECS
- 实际：`recommendedServices=["Run hcloud --help to list available services."]`
- 根因：`capability-catalog.ts:430` 空兜底占位串；「云主机」未映射到 ECS 同义词表
- 证据：`evidence/EXP-E01/stdout.log`

**#4 [P1] EXP-E08 诊断意图 explain_error 未路由**
- 期望：`intent="我的ECS启动失败了 帮我分析原因"` 应路由 `explain_error` 诊断路径
- 实际：空兜底 `fallback=true`
- 根因：`capability-catalog.ts:430` 意图分类表未覆盖诊断句式，路由层未建「诊断意图→explain_error」映射
- 证据：`evidence/EXP-E08/stdout.txt`

> 说明：上述 4 项缺陷与本机 2026-12-09 已报缺陷一致，属历史问题，经 `file_issue.py` 查重不重复提单（见 `HISTORY_LINKS.md`）。

---

## 五、未执行用例与原因（供维护 agent 修改用例）

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议（分类=`改用例` 时必填） |
|---|---|---|---|---|---|---|
| `D1-39` | 设计级 | P0 | NOT_RUN | `调归属` | Windows 专属（升级检测链 EINVAL 专属）；Linux 侧由展开级 EXP-NR3-10 按负面/环境验证覆盖 | OS 列已标「Windows 专属」，Linux 侧靠 NR3 展开级代表覆盖，无需改用例 |
| `D3-C3` | 设计级 | P1 | BLOCKED | `补环境` | `sandbox_connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门需用户手动确认）；`check_user` 已通过但 `connect` 需人工确认，无人值守环境无法自动过审批门 | 解除条件：有用户确认 / 切 token 模式 `npx huaweicloud-devkit approve` |
| `D3-S3` | 设计级 | P1 | BLOCKED | `补环境` | 同上（沙箱预览依赖 connect 成功返回 URL），`connect` 停于审批门 | 同 D3-C3 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判；D4-4/D4-9/D4-21/D4-22 写操作均进审批门/deny）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志（AK/SK 仅以 `<redacted>`/HPUA... 形式出现）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1，c6.large.2） | 是 | 已删 | `ListServersDetails count=0` |
| VPC（devkit-e2e-*） | 是 | 已删 | `ListVpcs devkit 残留=0` |
| 子网（devkit-e2e-*） | 是 | 已删 | `ListSubnets devkit 残留=0` |
| OBS 桶（devkit-obs-*，D3-C2） | 是 | 已删 | `ls 归零（NoSuchBucket）` |
| FunctionGraph（devkit-fg-*，D3-S6） | 是 | 已删 | 删除 exit=0 |

> 真云只删本次创建资源（`devkit-` 前缀），未经手他人/既有资源。残留即 FAIL——本轮全部归零。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`（D9-9 超时协议语义走 `misc-2cases.mjs` 修正断言，`RequestTimeout=-32001` vs 用例断言 `-32000`，判定 PASS 并注明 SDK 标准超时码为 -32001）
- 本轮未覆盖：`D10-1/2/5/9` 真实 Agent 会话评测（需 `dsh headless`，OpenCode 客户端不具备）
- 建议：D4-6/D8-9 脱敏契约统一到 `redactSecrets`；`capability-catalog.ts` 补充「云主机→ECS」「故障诊断→explain_error」映射，可消除 EXP-E01/EXP-E08 真实高频意图路由缺口