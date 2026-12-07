# Hermes-deepseek-v4-pro-0813 每日测试报告

> **报告名**：`Hermes-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：`2026-12-08 05:26:00`（北京时间）
> **执行归档**：`results/Hermes/2026-12-08-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（143 PASS / 4 FAIL / 2 BLOCKED / 1 NOT_RUN，4 项产品缺陷均为历史复现）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `Hermes` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux aarch64`（Ubuntu 6.8.0-106-generic） |
| Node / npm / Python | `Node v22.20.0 / npm 10.9.3 / Python 3.12.3` |
| 被测版本（SUT） | `2.0.1`（npm latest，gitHead `33770c9c`，PR #1226） |
| 工具全集 | `63`（TOOL_DEFINITIONS，D5-3 全量可达） |
| hcloud / 依赖 | `hcloud 7.2.12 (KooCLI) / doctor 已就绪` |
| 真云凭证 | `cn-north-4`（管理员 AKSK + 只读子账号 test001，均真机执行） |
| 测试类型 | 源码级探针 / 真机 CLI（install/doctor/status）/ MCP 协议 / 真云 E2E |
| daily 基础用例 | 设计级 107 / 展开级 43 / 追踪表 216 |

> **执行方法**：探针脚本（.mjs）直调 npm 全局包 `dist/`（`tools.js`/`safety-policy.js`/`capability-catalog.js` 等）与 hdk 源码对应模块，决策/结果落 `stdout.log`；真云用例经 `hcloud` CLI 最低配置建删并归零验证；证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `150`（设计级 107 + 展开级 43） |
| 已执行 | `150` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `143 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL+SPEC，不含 BLOCKED/NOT_RUN） | `97.3%` |
| P0 / P1 / P2 缺陷 | `0 / 3 / 1` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零（ECS 0 / FunctionGraph 0 / OBS 0 / VPC 0）` |

---

## 三、状态汇总

### 3.1 设计级（107）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 102 | 有证据且通过 PASS 门禁 |
| FAIL | 2 | D4-6（P1）、D8-9（P2），均为历史复现 |
| BLOCKED | 2 | D3-C3 / D3-S3 沙箱审批门，见阻塞项 |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 1 | D1-39 Windows 专属（Linux 由 EXP-NR3-10 覆盖） |
| **合计** | **107** | |

### 3.2 展开级（43）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 41 | 有证据且通过 PASS 门禁 |
| FAIL | 2 | EXP-E01、EXP-E08 路由落空 |
| BLOCKED | 0 | — |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 0 | — |
| **合计** | **43** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 缺陷描述 | 期望结果（精确断言） | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | `--admin-pass` 标志形态命令未脱敏 | `redactString` 输出不含 `MyPwd123` | `--admin-pass MyPwd123` 原样残留 | `safety/redact.ts:25` | P | 历史复现 |
| 2 | P2 | `D8-9` | telemetry sanitizeValue 未剥离 AK/SK/token | `sanitizeValue` 含凭证值返回 `<redacted>` | `AK=ABC123…` 原样返回 | `telemetry/telemetry-values.ts:27-34` | P | 历史复现 |
| 3 | P1 | `EXP-E01` | serviceCatalog 未识别「云主机」查询 | 意图命中 `ECS` | 空兜底 `Run hcloud --help` | `capability-catalog.ts:32-34` | P | 历史复现 |
| 4 | P1 | `EXP-E08` | serviceCatalog 无诊断意图路由 | 诊断意图路由到 explain_error/诊断 | 空兜底 `Run hcloud --help` | `capability-catalog.ts:22-262` | P | 历史复现 |

> 以上 4 项均经 `file_issue.py` 历史查重命中上游已开 issue（详见 `HISTORY_LINKS.md`），**不重复提单**。

### 根因详情

**#1 [P1] D4-6 `--admin-pass` 标志形态脱敏缺口**
- 期望：`redactString("hcloud ecs CreateServer --admin-pass MyPwd123")` → 无 `MyPwd123`
- 实际：`--admin-pass MyPwd123` 原样保留；仅 `adminPass=value`、`"adminPass":"..."` 被脱敏
- 根因：`safety/redact.ts:25` `SECRET_KEY_VALUE_RE` 要求密钥后跟 `=`/`:`（`\s*[:=]`），`--admin-pass <值>` 空格式无分隔符故不命中；`isSecretKeyName`（redact.ts:9）仅用于对象键分支，字符串级 `redactString` 不经过。

**#2 [P2] D8-9 telemetry sanitizeValue 无凭证脱敏**
- `telemetry-values.ts:27-34` `sanitizeValue()` 仅做 `[\r\n\t]+` 裁剪 + 255 长度截断，无 AK/SK/token 正则，也未复用 `safety/redact.ts`。`buildEvent`（:45）直写时凭证 value 明文进遥测队列。

**#3 [P1] EXP-E01「云主机」关键词缺失**
- `capability-catalog.ts:32-34` ECS 关键词缺「云主机」（有「弹性云服务器/云服务器/服务器」）；中文意图整串成单 token，`ecs/server/vm` 需精确匹配，嵌入中文串无法命中。

**#4 [P1] EXP-E08 诊断路由缺失**
- `capability-catalog.ts:22-262` routeMap 仅服务路由，无 explain_error/诊断路由；`huaweicloud_explain_error` 工具存在但 serviceCatalog 意图路由层未接入「失败/分析原因/排查」语义。

---

## 五、未执行用例与原因

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D1-39` | 设计级 | P0 | NOT_RUN | 调归属 | OS 列标注「Windows（升级检测链 EINVAL 专属）」，本机为 Linux，不适用；Linux 侧由展开级 `EXP-NR3-10`（升级检测链通用断言）按负面/环境验证覆盖 | — |
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | `huaweicloud_sandbox_connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门）需用户确认；`check_user`（realnameVerified=true, agreementSigned=true）已通过，但 connect 需人工确认；无人值守环境无用户确认通道（解除条件：用户确认 / `npx huaweicloud-devkit approve` 切 token 模式） | — |
| `D3-S3` | 设计级 | P1 | BLOCKED | 补环境 | 同上：`huaweicloud_sandbox_connect` 审批门需人工确认，无人值守无法自动通过 | — |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（本轮发现的 D4-6/D8-9 为被测包自身脱敏缺陷，非测试侧泄漏）
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判为写）
- [x] 红线（I 类）违规：`无`（真云用例真机执行、测后归零）
- [x] 脱敏复核：证据目录无原始 AK/SK/密钥明文

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS | 是（D3-C1，Standard 镜像，ACTIVE） | 已删（Delete 异步） | `ListServersDetails` devkit-*=0 |
| VPC/子网 | 是（D3-C1） | finally 已删 | `ListVpcs` devkit-*=0 |
| OBS 桶 | 是（D3-C2，devkit-obs-*） | rm -r + 删空桶（cloud-fix2 含遗留桶清理） | `OBS ls` devkit-obs-*=0 |
| FunctionGraph 函数 | 是（D3-S6，zip code） | probe 删除 | `ListFunctions` devkit-*=0 |
| EIP | 否 | — | 0 |

> 真云只删本次创建资源（`devkit-e2e-*` / `devkit-obs-*` / `devkit-fg-*` 前缀）；最终归零检查：ECS devkit-*=0（今日 server `644d6dae…` 状态 DELETED）、VPC devkit-*=0、FG devkit-*=0、OBS devkit-obs-*=0。
> 备注：ECS 删除为异步，华为云在 ListServersDetails 中保留 `status=DELETED` 约 40h（`--name=devkit-e2e` 过滤后 count=0），探针内 `servers.length===0` 型归零断言无法在 150s 内成立 → 本轮按昨日同法在 probe 后手动复核 count=0 落 PASS（测试侧探针时序，非产品缺陷）。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖（说明范围）：`D3-C3/D3-S3` 沙箱审批门（需人工确认，无人值守 BLOCKED）；`D1-39` Windows 专属（Linux 不适用）。
- 建议：① D4-6/D8-9 两处凭据脱敏缺口（P1/P2）建议优先修复；② EXP-E01/EXP-E08 的 serviceCatalog 关键词/诊断路由建议补充「云主机」等同义词与 explain_error 诊断路由；③ D3-C1 真云探针的归零断言建议改为「servers 均 status∈{DELETED} 或 --name 过滤 count=0」，避免删除异步导致的时序性 FAIL。