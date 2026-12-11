# OpenCode-DeepSeek-V4-Pro 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：2026-12-12 05:27:02（北京时间）
> **执行归档**：`results/OpenCode/2026-12-12-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（4 项 FAIL 缺陷，均与 2026-12-09/12-10 已报缺陷一致，属历史问题；无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4-Pro` |
| OS / 架构 | `Linux` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.3-next.0`（npm @next，gitHead `fe781da2`） |
| 工具全集 | `71`（tools TOOL_DEFINITIONS，D5-3 全量枚举验证） |
| hcloud / 依赖 | `KooCLI 7.2.12` / doctor 确认已配置 |
| 真云凭证 | `cn-north-4`（AKSK 已配置；D4-13 用只读子账号 test001） |
| 测试类型 | 源码级探针 / MCP 协议 / 真机 CLI / 真云 E2E（建删归零） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：探针脚本（`.mjs`）直调 `hdk/plugins/huaweicloud-core/dist/*` 导出函数（`judgeUpdate`/`redactSecrets`/`classifyRawCommand`/`serviceCatalog`/`sanitizeValue`/`planHcloudCommand`/`consumeApprovalToken` 等），决策/结果落 `evidence/<case-id>/stdout.log`；CLI 真机执行（doctor/status/--help）；MCP 协议层走 `initialize→list→call` 与 stdio framing；真云 E2E 用 `hcloud` 真机建删资源（ECS 建→ACTIVE→删归零、OBS 建桶→删、FunctionGraph 建→删）；D10 评测走 `eval/harness/run-eval.mjs` 确定性路由；D4-13 用 `run-as-readonly.py` 注入只读子账号实测最小权限。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `139 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 143） | `97.2%` |
| P0 / P1 / P2 新增缺陷 | `0 / 0 / 0`（4 项 FAIL 均为历史问题，查重不重复提单） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS/OBS/FunctionGraph/VPC/子网 均建后删净，云端本次 devkit 资源 count=0） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单 |
| BLOCKED | `2` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `1` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `37` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | D4安全 | --admin-pass 标志形态明文残留 | `safety/redact.ts:24` + `lib/supplemental-redaction.ts:28` | 历史问题 |
| 2 | P2 | `D8-9` | D8质量 | 遥测 sanitizeValue 未脱敏 AK/SK/token | `telemetry/telemetry-values.ts:27` | 历史问题 |
| 3 | P1 | `EXP-E01` | D10评测 | serviceCatalog 中文意图路由未命中（华北北京四云主机） | `capability-catalog.ts:430` | 历史问题 |
| 4 | P1 | `EXP-E08` | D10评测 | 诊断意图 explain_error 未路由（空兜底） | `capability-catalog.ts:430` | 历史问题 |

> 上述 4 项缺陷与本机 2026-12-09/12-10 已报缺陷一致，属历史问题，`file_issue.py` 历史查重后不重复提单（见 `HISTORY_LINKS.md`）。

### 根因详情

**#1 [P1] D4-6 --admin-pass 标志形态明文残留**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 应不含 `MyPwd123`
- 实际：明文 `MyPwd123` 残留（`key=value`/JSON 形态已脱敏，但 `--flag <value>` 空白分隔形态未折叠）
- 根因：`safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖键后跟 `[=:]` 分隔符形态）+ `lib/supplemental-redaction.ts:28`（横杠标志折叠仅接入 argv 数组路径，未接入 `redactSecrets` 字符串路径）
- 证据：`evidence/D4-6/stdout.txt`

**#2 [P2] D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token**
- 期望：遥测取值层对 AK/SK/token 字符串应脱敏
- 实际：`sanitizeValue("AK=...")`/`sanitizeValue("sk=...")`/`sanitizeValue("token=...")` 全部原样保留
- 根因：`telemetry/telemetry-values.ts:27`（`sanitizeValue` 仅换行/长度折叠，无密钥正则脱敏）
- 证据：`evidence/D8-9/stdout.txt`

**#3 [P1] EXP-E01 serviceCatalog 中文意图路由未命中**
- 期望：「华北北京四有哪些云主机」应路由到 ECS
- 实际：返回占位串 `Run hcloud --help to list available services.`
- 根因：`capability-catalog.ts:430`（「云主机」未映射 ECS 同义词表，落空兜底）
- 证据：`evidence/EXP-E01/stdout.log`

**#4 [P1] EXP-E08 诊断意图 explain_error 未路由**
- 期望：「ECS 启动失败帮我分析原因」应路由到 `explain_error` 诊断路径
- 实际：空兜底（`fallback=true`），未命中诊断能力
- 根因：`capability-catalog.ts:430`（意图分类表未覆盖故障诊断句式，未建立「诊断意图→explain_error」映射）
- 证据：`evidence/EXP-E08/stdout.txt`

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | 【调归属】Windows 专属 P0（升级检测链 EINVAL 专属）；本机 Linux 不适用，由展开级 EXP-NR3-10 按负面/环境验证覆盖（已 PASS） |

### BLOCKED

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED（审批门）需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve） | — |
| `D3-S3` | 设计级 | P1 | BLOCKED | 补环境 | 同上（沙箱预览依赖 connect 审批门，check_user 通过但 connect 需人工确认） | — |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判，D4-4/D4-9/D3-S2 写操作均进审批门）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志；D4-13 用只读子账号临时 env 注入，未替换管理员凭证

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 是（c6.large.2，自建 VPC/子网） | 已删（含磁盘） | 本次 devkit-e2e 残留 0 |
| VPC/子网（D3-C1） | 是 | 已删 | 残留 0 |
| OBS 桶（D3-C2） | 是 | 已删 | ls 归零（桶不存在） |
| FunctionGraph（D3-S6） | 是 | 已删（base URN） | devkit-fg 残留 0 |

> 真云只删本次创建资源（唯一 `devkit-<case>-<ts>` 前缀精确匹配）；删除前后全量盘点，未触碰既有/他人资源。云端本次 devkit 资源 count=0，归零完成。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖：真实 Agent 会话评测（D10-1/2/5/9，非 DSH 客户端无 `dsh --profile headless`）；Windows 专属 D1-39（本机 Linux，由 EXP-NR3-10 覆盖）
- 沙箱 E2E（D3-C3/D3-S3）受审批门阻塞：`sandbox_connect` 需人工确认，无人值守环境无法自动通过（非产品缺陷）
- 建议：1) `redactSecrets` 字符串路径接入横杠标志折叠，补 D4-6；2) 遥测 `sanitizeValue` 复用 `redactSecrets` 契约，补 D8-9；3) serviceCatalog 同义词表补「云主机→ECS」与「诊断意图→explain_error」映射，补 EXP-E01/E08
