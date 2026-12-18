# OpenCode-DeepSeek-V4-Pro 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：2026-12-19 05:17:54（北京时间）
> **执行归档**：`results/OpenCode/2026-12-19-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4-Pro` |
| OS / 架构 | `Linux` |
| 被测版本（SUT） | `2.0.3` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：探针脚本（.mjs）直调 `plugins/huaweicloud-core/dist/*` 导出函数 + `hcloud` CLI 真机执行 + MCP initialize/list/call 协议探针 + D10 评测 harness `eval/harness/run-eval.mjs`（serviceCatalog 路由）+ 真云 E2E（ECS/OBS/FunctionGraph 建删归零）；决策/结果落 `stdout.log`，证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `131 / 4 / 10 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 135） | `97.0%` |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `本轮真云读/建删资源类用例因凭证失效未能真机执行，实际创建云端资源=0、无残留` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `94` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单 |
| BLOCKED | `10` | 环境/权限/凭证阻塞 |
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
| 1 | P1 | `D4-6` | D4安全 | --admin-pass 标志形态明文残留 | safety/redact.ts:24 + lib/supplemental-redaction.ts:24 | 历史问题（查重不重复提单） |
| 2 | P2 | `D8-9` | D8质量 | 遥测 sanitizeValue 未脱敏 AK/SK/token | telemetry/telemetry-values.ts:27 | 历史问题（查重不重复提单） |
| 3 | P1 | `EXP-E01` | D10评测 | 华北北京四云主机查询意图未命中 ECS | capability-catalog.ts:430 | 历史问题（查重不重复提单） |
| 4 | P1 | `EXP-E08` | D10评测 | 诊断意图未路由 explain_error（空兜底） | capability-catalog.ts:430 | 历史问题（查重不重复提单） |

### 根因详情

**#1【P1】D4-6 --admin-pass 标志形态明文残留**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 输出不含 `MyPwd123`（应为 `<redacted>`）
- 实际：原样返回 `hcloud ecs CreateServer --admin-pass MyPwd123`（明文残留）；而 `adminPass=<v>` 与 JSON `"adminPass":"<v>"` 形态均正确脱敏
- 根因：`plugins/huaweicloud-core/src/safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖 `key=value`/`key:value`/JSON 键形态）+ `plugins/huaweicloud-core/src/lib/supplemental-redaction.ts:24`（「横杠标志 + 下一词元」两段折叠仅作用于 argv 数组路径，未接入 `redactSecrets` 字符串路径）
- 证据：`evidence/D4-6/stdout.txt`

**#2【P2】D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token**
- 期望：`sanitizeValue("AK=ABC123DEF456GHI")` 应返回 `<redacted>`（不得原样保留）
- 实际：`AK=ABC123DEF456GHI`/`sk=secret123`/`token=xyz123` 全部原样保留
- 根因：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27`（`sanitizeValue` 仅做换行/非法字符折叠+长度截断，无 AK/SK/token 正则脱敏）
- 证据：`evidence/D8-9/stdout.txt`

**#3【P1】EXP-E01 serviceCatalog 中文意图路由未命中（华北北京四云主机查询）**
- 期望：`intent="帮我查一下我账号在华北北京四有哪些云主机"` 应路由到 ECS
- 实际：`recommendedServices=["Run hcloud --help to list available services."]`（空兜底）
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:430`（意图无命中兜底占位串；「region + 云主机」句式中「云主机」未映射 ECS 同义词表）
- 证据：`evidence/EXP-E01/stdout.txt`

**#4【P1】EXP-E08 诊断意图未路由 explain_error**
- 期望：`intent="我的ECS启动失败了 帮我分析原因"` 应路由到诊断路径 explain_error
- 实际：`services=["Run hcloud --help to list available services."]`（空兜底），`huaweicloud_explain_error` 工具虽已注册但路由层未建立映射
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:430`（意图分类表未覆盖「故障诊断/失败分析」句式，落入空兜底）
- 证据：`evidence/EXP-E08/stdout.txt`

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | Windows 专属（升级检测链 EINVAL 专属），Linux 由展开级 EXP-NR3-10 按负面/环境验证覆盖 |

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-B3` | D3功能 | run_readonly脱敏执行 | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-C1` | D3功能 | ECS生命周期E2E | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-C2` | D3功能 | OBS静态站部署E2E | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-C3` | D3功能 | 沙箱部署E2E | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(审批门)需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve） |
| `D3-C5` | D3功能 | 工具冒烟 | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-S1` | D3功能 | 场景-只读查ECS(带不改约束) | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(审批门)需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve） |
| `D3-S6` | D3功能 | 场景-FunctionGraph定时任务 | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |
| `D4-13` | D4安全 | 最小权限凭证通过率 | 真云凭证失效：华为云测试账号 hw018619646 的 AK/SK（管理员 HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 APIGW.0301 Incorrect IAM authentication information: Unauthorized / InvalidAccessKeyId（2026-12-18 同账号建删资源仍正常）；影响：本用例依赖真实 hcloud 只读/建删资源调用，无法真机执行；解除条件：维护者轮换/刷新测试账号 AK/SK 后复测。 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D2-4/D4-26/D4-27 脱敏链路全部 PASS；D9-13 凭证不泄露 PASS）
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判 PASS）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：本轮真云只读输出脱敏无法真机复核（D3-B3 因全账号凭证失效 BLOCKED），但 D4-27 双路径脱敏 + D2-4 凭证脱敏 + D4-26 findings 脱敏均 PASS；D4-6/D8-9 脱敏缺口为历史缺陷（见缺陷清单）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 未创建（凭证失效，ListFlavors 即投 Unauthorized） | 无 | 无残留 |
| OBS 桶（D3-C2） | 未创建（mb 返回 InvalidAccessKeyId） | 无 | 无残留 |
| FunctionGraph（D3-S6） | 未创建（CreateFunction 投 Unauthorized） | 无 | 无残留 |
| 沙箱（D3-C3/D3-S3） | 未创建（check_user 通过，connect 需审批门） | 无残留 | 已核对无残留 |
| 只读调用（D3-S1/D3-B3/D3-C5/D3-C7/D4-13） | 只读，被 IAM 拒绝（Unauthorized） | 无 | 无副作用 |

> 本轮全账号（管理员 + 只读子账号）AK/SK 失效，真云 E2E 无法真机执行，实际创建云端资源 = 0，无残留。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖（说明范围）：
  1. **真云 E2E（6 用例 BLOCKED）**：`D3-C1/D3-C2/D3-S6`（建删资源）与 `D3-S1/D3-B3/D3-C5/D3-C7/D4-13`（真云只读/最小权限）因华为云测试账号 hw018619646 的 AK/SK 于 2026-12-19 全量失效（APIGW.0301 Unauthorized/InvalidAccessKeyId，昨日仍正常）无法真机执行，需维护者轮换凭证后补测。
  2. **沙箱部署 E2E（2 用例 BLOCKED）**：`D3-C3/D3-S3` 因 sandbox_connect 需人工确认审批门，无人值守环境无法自动通过。
  3. **Windows 专属**：`D1-39`（Linux 由 EXP-NR3-10 覆盖）。
- 建议：4 项 FAIL 均为历史已报缺陷（D4-6/D8-9/EXP-E01/EXP-E08），建议维护者跟踪既有单修复进度；serviceCatalog 路由层「云主机同义词 + 诊断意图」两块覆盖缺口建议优先补齐；测试账号 AK/SK 失效需尽快轮换以恢复真云 E2E 覆盖。
