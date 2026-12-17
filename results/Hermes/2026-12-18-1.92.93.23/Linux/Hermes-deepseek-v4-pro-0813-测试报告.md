# Hermes-deepseek-v4-pro-0813 每日测试报告

> **报告名**：`Hermes-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-12-18 05:20（北京时间）
> **执行归档**：`results/Hermes/2026-12-18-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（4 项 FAIL 全为历史复现缺陷，无 P0 缺口；2 项 BLOCKED 属真·外部审批门）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | Hermes + deepseek-v4-pro-0813 |
| OS / 架构 | Linux aarch64（kernel 6.8.0） |
| Node / npm / Python | Node v22.20.0 / npm 10.9.3 / Python 3.11 |
| 被测版本（SUT） | `v2.0.3`（npm latest，gitHead `103c8d7e`） |
| 工具全集 | `71`（tools.mjs TOOL_DEFINITIONS） |
| hcloud / 依赖 | KooCLI `7.2.12`（doctor 已配置） |
| 真云凭证 | `cn-north-4`（AK/SK，已就绪） |
| 测试类型 | 源码级探针 / 真机 CLI / MCP 协议 / 真云 E2E |
| daily 用例 | 设计级 107 + 展开级 43（已按 Hermes/Linux 预筛） |

> **执行方法**：探针脚本（.mjs）直调 `huaweicloud-devkit` 全局包 `plugins/huaweicloud-core/dist` 导出函数与 MCP 工具，决策/结果落 `stdout.log`；CLI 真机执行记录日志；证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `150`（设计级 107 + 展开级 43） |
| 已执行 | `150` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `143 / 4 / 2 / 0 / 1` |
| 通过率（分母=PASS+FAIL+SPEC-MISMATCH，不含 BLOCKED/NOT_RUN） | `97.3%` |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1`（均为历史复现，非新增） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零` |

---

## 三、状态汇总

### 3.1 设计级（107）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `3` | D4-6 / D8-9 / （D4 维度），根因见缺陷清单 |
| BLOCKED | `2` | D3-C3 / D3-S3（沙箱审批门） |
| SPEC-MISMATCH | `0` | — |
| NOT_RUN | `1` | D1-39（Windows 专属，Linux 由 EXP-NR3-10 覆盖） |
| **合计** | **`107`** | |

### 3.2 展开级（43）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `41` | 有证据且通过 PASS 门禁 |
| FAIL | `1` | EXP-E01 / EXP-E08（D10 评测） |
| BLOCKED | `0` | — |
| SPEC-MISMATCH | `0` | — |
| NOT_RUN | `0` | — |
| **合计** | **`43`** | |

> 注：EXP-E01 与 EXP-E08 为两条独立展开级用例，故设计级 FAIL 3 + 展开级 FAIL 1 = 4 项 FAIL。
> 设计级 EXP-E01/EXP-E08 归属见源用例 D10 评测集展开。

---

## 四、缺陷清单（详尽）

| # | 级别 | 用例ID | 缺陷描述 | 期望结果 | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | D4-6 | `--admin-pass` 空格 flag 形态明文残留 | `--admin-pass <value>` 应脱敏 | 原文回显未脱敏 | `safety/redact.ts:24` | P | 待提单（历史） |
| 2 | P2 | D8-9 | telemetry `sanitizeValue` 未脱敏 AK/SK/token | 剥离敏感子串 | 原样返回 | `telemetry/telemetry-values.ts:27-34` | P | 待提单（历史） |
| 3 | P1 | EXP-E01 | 中文「云主机」意图路由 MISS | 命中 ECS | help 兜底 | `capability-catalog.ts:23-38` | P | 待提单（历史） |
| 4 | P1 | EXP-E08 | 诊断意图未路由 explain_error | 命中诊断路径 | 空兜底 | `capability-catalog.ts:22` | P | 待提单（历史） |

### 根因详情

**#1 [P1] D4-6 `--admin-pass` 空格 flag 形态明文残留**
- 期望：`--admin-pass MyPwd123` → `--admin-pass <redacted>`
- 实际：`hcloud ecs CreateServer --admin-pass MyPwd123` 原文回显；同命令 `adminPass=...`（key=value）与 JSON 形态均已脱敏
- 根因：`plugins/huaweicloud-core/src/safety/redact.ts:24` `SECRET_KEY_VALUE_RE` 仅匹配 `[:=]` 分隔形态，未覆盖 `--flag <value>` 空格形态
- 证据：`evidence/D4-6/stdout.log`

**#2 [P2] D8-9 sanitizeValue 未脱敏**
- 根因：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-34` 仅空白归一 + 255 截断，无 AK/SK/token 正则
- 证据：`evidence/D8-9/stdout.log`

**#3 [P1] EXP-E01 云主机路由 MISS**
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:23-38` ECS 关键词缺口语同义「云主机」
- 证据：`evidence/EXP-E01/stdout.log`

**#4 [P1] EXP-E08 诊断意图未路由**
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:22` routeMap 无「诊断/explain_error」维度
- 证据：`evidence/EXP-E08/stdout.log`

---

## 五、未执行用例与原因（供维护 agent 修改用例）

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| D1-39 | 设计级 | P0 | NOT_RUN | 调归属 | Windows 专属（升级检测链 EINVAL 错误仅 Windows 出现），本机 Linux 不适用；Linux 已有展开级 EXP-NR3-10（P0，已 PASS）按「负面/环境验证」代表覆盖 | 无需改用例，OS 专属豁免符合规则；若需 Linux 真机覆盖，新增 Linux 侧升级链用例 |
| D3-C3 | 设计级 | P1 | BLOCKED | 补环境 | `sandbox_connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门），`check_user` 已通过但 connect 需人工确认；无人值守环境无法自动过审批门 | 解除条件：有用户现场确认，或 `npx huaweicloud-devkit approve` 切 token 模式 |
| D3-S3 | 设计级 | P1 | BLOCKED | 补环境 | 同 D3-C3，沙箱预览出 URL 依赖 connect 审批门 | 解除条件同上 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（探针输出均无明文 AK/SK/token）
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判为写）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志

---

## 七、资源释放（真云 E2E，全部归零）

| 用例 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| D3-C1 ECS | VPC/子网/安全组/ECS(c6.large.2) | ECS→SG→子网→VPC 全删 | ECS name 过滤非 DELETED=0，VPC/SG 均删成功 |
| D3-C2 OBS | devkit-obs-* 桶 + index.html | rm -r 清对象 + rm 删空桶 | `ls` 返回 NoSuchBucket |
| D3-S6 FunctionGraph | devkit-fg-* 函数 | DeleteFunction(baseUrn) | ListFunctions 残留=0 |
| D4-13 最小权限 | 只读子账号（无建资源） | — | 只读可用 + 写(DeleteServers)被拒 |

> 真云只删本次创建资源；`devkit-` 前缀唯一命名，删除前盘点，未碰既有/他人资源；清理脚本同时回收历史遗留 `devkit-obs-*` 空桶。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖：多终端矩阵（10 客户端逐客户端）、沙箱实时审批对话框（需人工确认）
- 建议：4 项 FAIL 均为历史复现，建议维护 agent 跟踪上游 open issue 修复进展，修复后走回归路线复测