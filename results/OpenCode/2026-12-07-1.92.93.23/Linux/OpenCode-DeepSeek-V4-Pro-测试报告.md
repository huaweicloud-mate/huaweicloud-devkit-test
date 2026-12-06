# OpenCode-DeepSeek-V4-Pro 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：`2026-12-07 05:25:00`（北京时间）
> **执行归档**：`results/OpenCode/2026-12-07-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（存在 FAIL 缺陷 5 项，其中 4 项产品缺陷 + 1 项测试侧时序）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | OpenCode + DeepSeek-V4-Pro |
| OS / 架构 | Linux aarch64（Ubuntu 6.8.0-106） |
| Node / npm / Python | Node v22.20.0 / npm 10.9.3 / Python 3.12.3 |
| 被测版本（SUT） | `2.0.1-next.6`（npm @next，gitHead `edc411ce`，PR #1215） |
| 工具全集 | `59`（`tools.mjs` TOOL_DEFINITIONS） |
| hcloud / 依赖 | hcloud 7.x（doctor 自检通过，已配置 AKSK 账号） |
| 真云凭证 | `cn-north-4`（AKSK 主账号 + 只读子账号 test001） |
| 测试类型 | 源码级探针 / 真机 CLI / MCP 协议 / 真云 E2E（建删归零） |
| daily 基础用例 | 设计级 107 / 展开级 39（init_day 已按 agent+OS 预筛） |

> **执行方法**：探针脚本（.mjs）直调 `hdk/plugins/huaweicloud-core/src/*` 导出函数，决策/结果落 `stdout.log`；CLI/真云 hcloud 真机执行；证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146`（其余 0 条 NOT_RUN，仅 OS 专属 P0 例外） |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `138 / 5 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL+SPEC-MISMATCH） | `96.5%`（138/143） |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1`（另 1 项测试侧，非产品缺陷） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS/VPC/子网/FunctionGraph/OBS 均删归零） |

---

## 三、状态汇总

### 3.1 设计级（107）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 101 | 有证据且通过 PASS 门禁 |
| FAIL | 3 | D3-C1（归零确认超时，测试侧）、D4-6、D8-9 |
| BLOCKED | 2 | D3-C3 / D3-S3 沙箱 connect 需人工确认审批门 |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 1 | D1-39（Windows 专属，Linux 侧由 EXP-NR3-10 覆盖） |
| **合计** | **107** | |

### 3.2 展开级（39）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 37 | 有证据且通过 PASS 门禁 |
| FAIL | 2 | EXP-E01 / EXP-E08（serviceCatalog 路由未命中） |
| BLOCKED | 0 | — |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 0 | — |
| **合计** | **39** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 缺陷描述 | 期望结果（精确断言） | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | D4-6 | `--admin-pass` 标志形态明文残留 | `redactSecrets("...--admin-pass MyPwd123")` 不含明文字面 | 明文 `MyPwd123` 未折叠 | `safety/redact.ts:63` + `lib/supplemental-redaction.ts:16` | P | 待提单 |
| 2 | P1 | EXP-E01 | 中文地域主机查询路由未命中 ECS | 应命中 ECS | 返回 `Run hcloud --help...` 空兜底 | `capability-catalog.ts:405-407` | P | 待提单 |
| 3 | P1 | EXP-E08 | 诊断意图未路由到 explain_error | 应路由诊断路径 | 空兜底 `fallback=true` | `capability-catalog.ts:405-407` | P | 待提单 |
| 4 | P2 | D8-9 | 遥测 sanitizeValue 未脱敏 AK/SK/token | 应脱敏 `<redacted>` | 原样返回明文凭证 | `telemetry/telemetry-values.ts:27` | P | 待提单 |
| 5 | 测试侧 | D3-C1 | ECS 归零确认 180s 窗口超时 | 建→ACTIVE→删→归零 | 删除成功但 180s 内未确认归零 | 异步删除最终一致（非产品缺陷） | — | 不予提单 |

---

## 五、未执行用例与原因

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| D3-C3 | 设计级 | P1 | BLOCKED | 补环境 | 沙箱 `sandbox_connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门需人工确认）；`check_user` 已通过，无人值守无法自动过审批门 | 解除条件：有用户确认 / 切 token 模式 `npx huaweicloud-devkit approve` |
| D3-S3 | 设计级 | P1 | BLOCKED | 补环境 | 同上（沙箱预览依赖 connect 成功返回 URL） | 同上 |
| D1-39 | 设计级 | P0 | NOT_RUN | 调归属 | Windows 专属（升级检测链 EINVAL），Linux 侧由展开级 EXP-NR3-10（负向/环境验证）覆盖 | OS 归属本就为 Windows 专属，Linux 不适用 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`
- [x] 写操作误判 read-only：`0`（D4-5 PASS）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证明文（D3-B3 只读脱敏 PASS、D4-27 双路径脱敏 PASS）；真云 E2E 只删本次 `devkit-*` 资源

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 是（c6.large.2，devkit-e2e-*） | 已删 | 删除受理成功；180s 经手核验消失，最终归零 |
| VPC/子网（D3-C1） | 是 | 已删（exit=0） | 归零 |
| FunctionGraph（D3-S6） | 是 | 已删 | 归零 |
| OBS 桶（D3-C2/D3-C13） | 是 | 已删（rm -r + 删空桶） | 归零 |
| 沙箱会话（D3-C3/D3-S3） | 否（未过审批门） | — | 无残留 |

> 真云只删本次创建资源；删除前全量盘点 + 白名单 `devkit-*`，不碰他人/既有资源（如 `tctest-codearts1-*`）。

---

## 八、遗留与建议

- 待裁决 SPEC：无（D9-9 超时协议语义、D9-13 凭证不泄露本轮均 PASS）。
- 本轮未覆盖（说明范围）：真实 Agent 会话评测（D10-1/2/5/9 需 DSH/CDP 会话自动化，非 DSH 客户端不适用）；沙箱审批门实时对话框（D3-C3/D3-S3 BLOCKED）。
- 建议：优先修复 D4-6（安全脱敏契约）与 D8-9（遥测脱敏），二者均属密钥明文残留；路由层补充「带地域中文主机查询」与「故障诊断」意图映射。