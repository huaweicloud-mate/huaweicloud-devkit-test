# Hermes-deepseek-v4-pro-0813 每日测试报告

> **报告名**：`Hermes-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-12-16 05:15（北京时间）
> **执行归档**：`results/Hermes/2026-12-16-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（4 项 FAIL 全为历史复现缺陷，无 P0 缺口；2 项 BLOCKED 真·外部审批门；1 项 OS 专属豁免 NOT_RUN）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | Hermes + deepseek-v4-pro-0813 |
| OS / 架构 | Linux aarch64（Ubuntu 24.04，内核 6.8.0-106-generic） |
| Node / npm / Python | Node v22.20.0 / npm 10.9.3 / Python 3.12.3 |
| 被测版本（SUT） | `v2.0.3-next.0`（npm @next，gitHead `fe781da2`，PR #1246） |
| 工具全集 | `71`（`tool-definitions` TOOL_DEFINITIONS） |
| hcloud / 依赖 | `~/.local/bin/hcloud`（KooCLI，实机可执行） |
| 真云凭证 | `cn-north-4`（AK/SK 管理员 + 只读子账号 test001） |
| 测试类型 | 源码级探针 / 真机 CLI / MCP 协议 / 真云 E2E |
| 设计真源 | daily 精选：设计级 107 / 展开级 43（Hermes/Linux 预筛）/ 追踪表 216 行 |

> **执行方法**：探针脚本（.mjs）直调 `huaweicloud-core/dist/*` 导出函数，决策/结果落 `stdout.log`；CLI 真机执行记录日志；证据统一落 `evidence/<case-id>/`。真云用例以唯一 `devkit-` 前缀建删资源，测后归零。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `150`（设计级 107 + 展开级 43） |
| 已执行 | `150` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `143 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL） | `97.3%`（143/147） |
| P0 / P1 / P2 新增缺陷 | `0 / 0 / 0`（4 项 FAIL 全为历史复现，见 HISTORY_LINKS.md） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS/OBS/FunctionGraph 建删归零验证通过） |

---

## 三、状态汇总

### 3.1 设计级（107）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | D4-6、D8-9（历史复现） |
| BLOCKED | `2` | D3-C3、D3-S3（沙箱审批门） |
| SPEC-MISMATCH | `0` | — |
| NOT_RUN | `1` | D1-39（Windows 专属，Linux OS 豁免） |
| **合计** | **`107`** | |

### 3.2 展开级（43）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `41` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | EXP-E01、EXP-E08（历史复现） |
| BLOCKED | `0` | — |
| SPEC-MISMATCH | `0` | — |
| NOT_RUN | `0` | — |
| **合计** | **`43`** | |

---

## 四、缺陷清单（4 项，均为历史复现）

| # | 级别 | 用例ID | 缺陷描述 | 期望结果（精确断言） | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | `--admin-pass` 空格 flag 形态明文残留 | flag 后密码值应脱敏为 `<redacted>` | `--admin-pass MyPwd123` 原文回显；JSON/key=value 已脱敏 | `src/safety/redact.ts:24-25` | P | 历史复现 |
| 2 | P2 | `D8-9` | sanitizeValue 未做凭证脱敏 | 应移除 ak/sk/token 敏感值 | `AK=...`/`sk=...`/`token=...` 原样返回 | `src/telemetry/telemetry-values.ts:27-34` | P | 历史复现 |
| 3 | P1 | `EXP-E01` | 中文「云主机」意图路由 MISS | 应路由命中 ECS | 回退 `Run hcloud --help` | `src/capability-catalog.ts:24-37` | P | 历史复现 |
| 4 | P1 | `EXP-E08` | 诊断意图未路由到 explain_error | 应命中诊断路径 | 空兜底（explain_error 工具已注册但路由层无入口） | `src/capability-catalog.ts:22` routeMap | P | 历史复现 |

### 根因详情

**#1 [P1] D4-6 `--admin-pass` 空格 flag 形态明文残留**

- 期望：`hcloud ecs CreateServer --admin-pass MyPwd123` → `--admin-pass <redacted>`
- 实际：`... --admin-pass MyPwd123` 原文回显；`adminPass=MySecretPwd123`、`{"server":{"adminPass":"MyPwd123"}}` 均已脱敏
- 根因：`plugins/huaweicloud-core/src/safety/redact.ts:24-25`

```javascript
const SECRET_KEY_VALUE_RE =
  /((?:...|admin[_-]?pass|...)\*["']?\s*[:=]\s*[\\"']*\s*)("[^"]*"|'[^']*'|[^\s,;]+)/gi;
```

`admin[_-]?pass` 只匹配其后跟 `:`/`=`（`[:=]`）分隔的形态；`--flag <value>` 空格分隔形态不在覆盖内。

- 证据：`evidence/D4-6/stdout.log`

**#2 [P2] D8-9 sanitizeValue 未脱敏 AK/SK/token**

- 期望：`sanitizeValue("AK=ABC123DEF456GHI")` 应剥离敏感值
- 实际：原样返回 `AK=ABC123DEF456GHI`
- 根因：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-34`，`sanitizeValue` 仅做 `\r\n\t` 归一 + 255 截断，无 AK/SK/token 正则脱敏
- 证据：`evidence/D8-9/stdout.log`

**#3 [P1] EXP-E01 中文「云主机」意图路由 MISS**

- 期望：`serviceCatalog("...哪些云主机")` 命中 ECS 查询→run_readonly
- 实际：返回 `Run hcloud --help to list available services.`
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:24-37`，ECS 路由关键词表含「弹性云服务器/云服务器/服务器/虚拟机」，缺口语同义「云主机」
- 证据：`evidence/EXP-E01/stdout.log`

**#4 [P1] EXP-E08 诊断意图未路由到 explain_error**

- 期望：诊断意图命中 explain_error→诊断
- 实际：`serviceCatalog("我的ECS启动失败了 帮我分析原因")` → routes=false、空兜底
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:22`，`routeMap` 无诊断/explain_error 路由条目
- 证据：`evidence/EXP-E08/stdout.log`

> 根因详情 + 唯一断言 + 复现证据见同目录 `FINDINGS.md`；历史关联单见 `HISTORY_LINKS.md`（上述 4 项经 file_issue.py 查重均命中上游 open issue，不重复开单）。

---

## 五、未执行用例与原因

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D1-39` | 设计级 | P0 | NOT_RUN | 调归属（OS 豁免） | Windows 专属（升级检测链 EINVAL 专属），本机为 Linux；Linux 侧由展开级 EXP-NR3-10 按负面/环境验证覆盖（已 PASS） | 无需改用例，属 OS 专属豁免（符合「唯一例外=OS 专属 P0 用例在非对应 OS」） |
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | sandbox_connect 返回 `ASK_CONFIRMATION_REQUIRED`（审批门）；`sandbox_check_user` 已通过但 connect 需人工确认，无人值守环境无法自动通过审批门。解除条件：有用户确认 / `npx huaweicloud-devkit approve` 切 token 模式 | — |
| `D3-S3` | 设计级 | P1 | BLOCKED | 补环境 | 同上（D3-C3 同链路，沙箱预览 URL 依赖 connect 成功） | — |

> 展开级已被 init_day 按 Hermes/Linux 预筛，无「不适用本客户端/OS」的展开级遗留。

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`
- [x] 写操作误判 read-only：`0`
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志（D4-6/D8-9 为被测对象自身的脱敏缺陷，非测试侧泄漏）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 是（最低配置 + 自建 VPC/子网/安全组） | 已删（ECS→安全组→子网→VPC） | ECS 非 DELETED=0（name 过滤） |
| OBS 桶（D3-C2） | 是（建桶+上传 index.html） | 已删（rm -r 清对象 + rm 删空桶） | 桶不存在（NoSuchBucket / 404） |
| FunctionGraph 函数（D3-S6） | 是（建函数+列表验证） | 已删（DeleteFunction 无版本后缀 URN） | 函数列表残留 0 |
| 只读子账号写操作（D4-13） | 仅只读+写拒绝验证 | — | 无资源创建 |

> 真云只删本次创建资源；删除前全量盘点 + 白名单，未删既有/他人资源。残留 0。

---

## 八、遗留与建议

- 历史缺陷（本轮复现，未重复开单）：`D4-6`、`D8-9`、`EXP-E01`、`EXP-E08` —— 均在上游已有 open issue 跟踪（见 HISTORY_LINKS.md），建议上游按既有单推进修复。
- 本轮未覆盖（说明范围）：真实 Agent 会话行为评测（D10-1/2/5/9，需 DSH/CDP 会话自动化，Hermes 本机不具备，属真·外部依赖）；沙箱审批门后的端到端（需人工确认）。
- 建议：v2.0.3-next.0（gitHead fe781da2）本轮结果与本机前次一致，无回归；继续推进上述 4 项历史缺陷的修复闭环。