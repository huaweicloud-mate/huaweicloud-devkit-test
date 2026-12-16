# OpenCode-DeepSeek-V4-Pro 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4-Pro-测试报告.md`
> **生成时间**：2026-12-17 05:22:15（北京时间）
> **执行归档**：`results/OpenCode/2026-12-17-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4-Pro` |
| OS / 架构 | `Linux aarch64` |
| Node / npm / Python | Node v22.20.0 / npm 10.9.3 / Python 3.12.3 |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.3`（npm latest，gitHead `103c8d7e`） |
| 工具全集 | `71`（tools.mjs TOOL_DEFINITIONS） |
| hcloud / 依赖 | KooCLI 7.2.12（doctor 确认已配置） |
| 真云凭证 | cn-north-4（AK/SK 已配置，真机执行） |
| daily 基础用例 | 设计级 107 / 展开级 39 / 使命 mission-001 9 条 |

> **执行方法**：探针脚本（.mjs）直调 `plugins/huaweicloud-core/dist/*` 导出函数 + `hcloud` CLI 真机执行 + MCP initialize/list/call 协议探针 + 真云 E2E（ECS/OBS/FunctionGraph 建删归零）；决策/结果落 `stdout.log`，证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `139 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 143） | `97.2%` |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1`（全部为历史已报缺陷，查重不重复提单） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零（ECS/VPC/OBS/FunctionGraph 均建后删除并归零验证）` |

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
| 1 | P1 | `D4-6` | D4安全 | --admin-pass 标志形态明文残留 | safety/redact.ts:24 + lib/supplemental-redaction.ts:24 | 历史问题（查重不重复提单） |
| 2 | P2 | `D8-9` | D8质量 | 遥测 sanitizeValue 未脱敏 AK/SK/token | telemetry/telemetry-values.ts:27 | 历史问题（查重不重复提单） |
| 3 | P1 | `EXP-E01` | D10评测 | 华北北京四云主机查询意图未命中 ECS | capability-catalog.ts:430 | 历史问题（查重不重复提单） |
| 4 | P1 | `EXP-E08` | D10评测 | 诊断意图未路由 explain_error（空兜底） | capability-catalog.ts:430 | 历史问题（查重不重复提单） |

### 根因详情

**#1【P1】D4-6 --admin-pass 标志形态明文残留**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 输出不含 `MyPwd123`（应为 `<redacted>`）
- 实际：原样返回 `hcloud ecs CreateServer --admin-pass MyPwd123`（明文残留）；而 `adminPass=<v>` 与 JSON `"adminPass":"<v>"` 形态均正确脱敏
- 根因：`plugins/huaweicloud-core/src/safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖 `key=value`/`key:value`/JSON 键形态）+ `lib/supplemental-redaction.ts:24`（「横杠标志 + 下一词元」两段折叠仅作用于 argv 数组路径，未接入 `redactSecrets` 字符串路径）
- 证据：`evidence/D4-6/stdout.txt`

**#2【P2】D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token**
- 期望：`sanitizeValue("AK=ABC123DEF456GHI")` 应返回 `<redacted>`（不得原样保留）
- 实际：`AK=ABC123DEF456GHI`/`sk=secret123`/`token=xyz123` 全部原样保留
- 根因：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27`（`sanitizeValue` 仅做换行/非法字符折叠+长度截断，无 AK/SK/token 正则脱敏）
- 证据：`evidence/D8-9/stdout.txt`

**#3【P1】EXP-E01 serviceCatalog 中文意图路由未命中**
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
| `D1-39` | D1安装 | Windows 升级检测链可用性 | Windows 专属（升级检测链 EINVAL 专属），Linux 由展开级 EXP-NR3-10 按负面/环境验证覆盖（EXP-NR3-10 已 PASS） |

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(审批门)需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve） |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(审批门)需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve） |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D2-4/D4-26/D4-27 脱敏链路全部 PASS；D9-13 凭证不泄露 PASS）
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判 PASS）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：真云只读输出无 AK/SK/token 明文（D3-B3 run_readonly 脱敏 PASS）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 是（最低配置 s6.small.1，自建安全组） | 已删（ECS→安全组→子网→VPC） | 归零（ListServersDetails count=0） |
| OBS 桶（D3-C2） | 是（devkit-obs-<ts>） | 已删（rm -r 清对象→rm 删空桶） | 归零（ls 返回 NoSuchBucket） |
| FunctionGraph（D3-S6） | 是（定时函数） | 已删（无版本后缀 URN） | 归零 |
| 沙箱（D3-C3/D3-S3） | 未创建（check_user 通过，connect 需审批门） | 无残留 | 已核对无残留 |

> 真云只删本次创建的 devkit- 前缀资源，未碰他人/既有资源；遗留 OBS 空桶启动时已清理。残留 0。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖（说明范围）：`D3-C3/D3-S3 沙箱部署 E2E（sandbox_connect 需人工确认审批门，无人值守环境无法自动通过，标 BLOCKED）`；`D1-39 Windows 专属（Linux 由 EXP-NR3-10 覆盖）`
- 建议：4 项 FAIL 均为历史已报缺陷（D4-6/D8-9/EXP-E01/EXP-E08），建议维护者跟踪既有单修复进度；serviceCatalog 路由层「云主机同义词 + 诊断意图」两块覆盖缺口建议优先补齐。
