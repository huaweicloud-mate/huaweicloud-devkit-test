# OpenCode-DeepSeek-V4-Pro 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：2026-12-16 05:12:30（北京时间）
> **执行归档**：`results/OpenCode/2026-12-16-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（4 项 FAIL 缺陷，均与 2026-12-09/12-10/12-13/12-15 已报缺陷一致，属历史问题；无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4-Pro` |
| OS / 架构 | `Linux aarch64`（Ubuntu 24.04.4 LTS） |
| Node / npm / Python | `Node v22.20.0 / npm 10.9.3 / Python 3.12.3` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.3-next.0`（npm @next，gitHead `fe781da2`） |
| 工具全集 | `71`（tools TOOL_DEFINITIONS，D5-3 全量枚举验证） |
| hcloud / 依赖 | `KooCLI` / doctor 确认已配置 |
| 真云凭证 | `cn-north-4`（AKSK 已配置；D4-13 用只读子账号 test001 实测） |
| 测试类型 | 源码级探针 / MCP 协议 / 真机 CLI / 真云 E2E（建删归零） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：探针脚本（`.mjs`）直调 `hdk/plugins/huaweicloud-core/dist/*` 导出函数（`judgeUpdate`/`redactSecrets`/`classifyRawCommand`/`serviceCatalog`/`sanitizeValue`/`planHcloudCommand`/`consumeApprovalToken` 等），决策/结果落 `evidence/<case-id>/stdout.log`；CLI 真机执行（doctor/status/--help）；MCP 协议层走 `initialize→list→call` 与 stdio framing；真云 E2E 用 `hcloud` 真机建删资源（ECS 建→ACTIVE→删归零、OBS 建桶→上传→删归零、FunctionGraph 建→删归零）；D10 评测走确定性路由（15 条中文意图逐条调 `huaweicloud_service_catalog`）；D4-13 用只读子账号 test001 经 `run-as-readonly.py` 真机实测最小权限。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `139 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 143） | `97.2%` |
| P0 / P1 / P2 新增缺陷 | `0 / 0 / 0`（4 项 FAIL 均为历史问题，查重不重复提单） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS/VPC/子网/安全组/OBS/FunctionGraph 均建后删净；云端本次 devkit 资源终态 count=0） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单（D4-6、D8-9，均历史问题） |
| BLOCKED | `2` | 环境/权限/凭证阻塞（D3-C3、D3-S3 沙箱审批门） |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `1` | 未执行（D1-39 Windows 专属） |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `37` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单（EXP-E01、EXP-E08，均历史问题） |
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

> 上述 4 项缺陷与本机 2026-12-09/12-10/12-13/12-15 已报缺陷一致，属历史问题，`file_issue.py` 历史查重后不重复提单（见 `HISTORY_LINKS.md`）。

### 根因详情

**#1 [P1] D4-6 --admin-pass 标志形态明文残留**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 应不含 `MyPwd123`
- 实际：明文 `MyPwd123` 残留（`adminPass=MySecretPwd123`/JSON 形态已脱敏，但 `--flag <value>` 空白分隔形态未折叠）
- 根因：`safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖键后跟随 `[=:]` 分隔符形态）+ `lib/supplemental-redaction.ts:28`（横杠标志折叠仅接入 argv 数组路径，未接入 `redactSecrets` 字符串路径）
- 证据：`evidence/D4-6/stdout.txt`

**#2 [P2] D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token**
- 期望：遥测取值层对含 AK/SK/token 的字符串应脱敏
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
- 实际：空兜底（`fallback=true`），未命中诊断能力（`huaweicloud_explain_error` 工具已注册但路由层未建立映射）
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

## 六、安全/红线

- 真云用例（D3-C1 ECS 生命周期、D3-C2 OBS 静态站、D3-S6 FunctionGraph）均真机最低配置建删，测后归零验证（ECS/VPC/子网/安全组/OBS/FG 终态 count=0）。
- D3-C1 采用自建 devkit-e2e 前缀安全组 + VPC/子网，杜绝复用他客户端资源，ACTIVE 后稳定等待 20s 再删除，规避删除时序 race。
- D4-13 最小权限：只读子账号 test001 真机实测——只读 `ListServersDetails` 可用（count=0）+ 写 DeleteServers 被拒（无写权限），最小权限通过。
- 无红线 I 类违规；无凭证明文落地（D2-4 脱敏、D3-B3 run_readonly 无明文、D4-27 双路径脱敏均 PASS）。

## 七、资源释放

| 资源 | 建 | 删 | 归零 |
|---|---|---|---|
| ECS（devkit-e2e-*） | 1 轮 | 已删 | count=0（非 DELETED=0） |
| VPC / 子网 / 安全组（devkit-e2e-*） | 自建 | 已删 | count=0 |
| OBS（devkit-obs-*） | 建桶 | 已删 | ls 归零（无残留） |
| FunctionGraph（devkit-fg-*） | 建函数 | 已删 | 残留=0 |
| 只读子账号写操作 | 无 | — | 仅被策略拒绝，零创建 |

## 八、遗留建议

1. `D4-6` --admin-pass 标志形态脱敏缺口、`D8-9` 遥测 sanitizeValue 脱敏缺口、`EXP-E01`/`EXP-E08` serviceCatalog 路由覆盖缺口，均为多日连续复现的历史问题，建议维护者推进根因修复（详见 HISTORY_LINKS.md 关联历史单）。
2. `D3-C3`/`D3-S3` 沙箱 connect 审批门在无人值守环境下无法自动通过，建议提供 headless 审批路径或 token 模式自动化。
3. 每日 D3-C1 ECS 建删存在 ACTIVE 后立即删除的时序 race（本日已用自建安全组 + ACTIVE 后稳定等待 20s 规避），建议固化到母版探针。