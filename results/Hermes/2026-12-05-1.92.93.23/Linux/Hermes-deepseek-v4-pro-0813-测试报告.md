# Hermes-deepseek-v4-pro-0813 每日测试报告

> **报告名**：`Hermes-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：`2026-12-05 05:20:00`（北京时间）
> **执行归档**：`results/Hermes/2026-12-05-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（142 PASS / 5 FAIL / 2 BLOCKED / 1 NOT_RUN，4 项产品缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `Hermes` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux aarch64`（Ubuntu 6.8.0-106-generic） |
| Node / npm / Python | `Node v22.20.0 / npm 10.9.3 / Python 3.12.3` |
| 被测版本（SUT） | `2.0.1-next.6`（npm @next，gitHead `edc411ce`） |
| 工具全集 | `59`（tools.mjs TOOL_DEFINITIONS） |
| hcloud / 依赖 | `hcloud 7.2.12 (KooCLI) / doctor 已就绪` |
| 真云凭证 | `cn-north-4`（管理员 AKSK + 只读子账号 test001，均真机执行） |
| 测试类型 | 源码级探针 / 真机 CLI（install/doctor/status）/ MCP 协议 / 真云 E2E |
| daily 基础用例 | 设计级 107 / 展开级 43 / 追踪表 |

> **执行方法**：探针脚本（.mjs）直调 `hdk/plugins/huaweicloud-core/src/*` 导出函数（`tools.js`/`safety-policy.js`/`capability-catalog.js` 等）与 npm 全局包 dist 副本，决策/结果落 `stdout.log`；真云用例经 `hcloud` CLI 最低配置建删并归零验证；证据统一落 `evidence/<case-id>/`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `150`（设计级 107 + 展开级 43） |
| 已执行 | `150` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `142 / 5 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL+SPEC，不含 BLOCKED/NOT_RUN） | `96.6%` |
| P0 / P1 / P2 新增缺陷 | `0 / 2 / 2` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零（ECS 0 / FunctionGraph 0 / OBS 0 / VPC 0）` |

---

## 三、状态汇总

### 3.1 设计级（107）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 101 | 有证据且通过 PASS 门禁 |
| FAIL | 3 | D3-C1（测试侧 flavor 不匹配）、D4-6、D8-9 |
| BLOCKED | 2 | D3-C3 / D3-S3 沙箱审批门，见阻塞项 |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 1 | D1-39 Windows 专属（Linux 由 EXP-NR3-10 覆盖） |
| **合计** | **107** | |

### 3.2 展开级（43）

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | 41 | 有证据且通过 PASS 门禁 |
| FAIL | 2 | EXP-E01、EXP-E08 routing 落空 |
| BLOCKED | 0 | — |
| SPEC-MISMATCH | 0 | — |
| NOT_RUN | 0 | — |
| **合计** | **43** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 缺陷描述 | 期望结果（精确断言） | 实际结果 | 根因（文件:行号） | P/G/I | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | `--admin-pass` 标志形态命令未脱敏 | `redactSecrets` 输出不含 `MyPwd123` | `--admin-pass MyPwd123` 原样残留 | `safety/redact.ts:24-25` | P | 待提单 |
| 2 | P1 | `D8-9` | telemetry sanitizeValue 未剥离 AK/SK/token | `sanitizeValue` 含凭证值返回 `<redacted>` | `AK=ABC123…` 原样返回 | `telemetry/telemetry-values.ts:27-34` | P | 待提单 |
| 3 | P2 | `EXP-E01` | serviceCatalog 未识别「云主机」查询 | 意图命中 `ECS` | 空兜底 `Run hcloud --help` | `capability-catalog.ts:24-37` | P | 待提单 |
| 4 | P2 | `EXP-E08` | serviceCatalog 无诊断意图路由 | 诊断意图路由到 explain_error/诊断 | 空兜底 `Run hcloud --help` | `capability-catalog.ts:20-262` | P | 待提单 |
| 5 | 测试侧 | `D3-C1` | ECS E2E flavor/镜像不匹配（Ecs.0005） | ECS 建→ACTIVE→删→归零闭环 | `c6.large.2` 与镜像不匹配，创建失败（已归零） | 探针 flavor 选择（非产品缺陷） | — | 不予提单 |

### 根因详情

**#1 [P1] D4-6 `--admin-pass` 标志形态脱敏缺口**
- 期望：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` → 无 `MyPwd123`
- 实际：`--admin-pass MyPwd123` 原样保留；仅 `adminPass=value`、`"adminPass":"..."` 被脱敏
- 根因：`safety/redact.ts:24-25` `SECRET_KEY_VALUE_RE` 要求密钥后跟 `=`/`:`（`\s*[:=]`），`--admin-pass <值>` 空格式无分隔符故不命中；`isSecretKeyName`（redact.ts:4-16）仅用于对象键分支（redact.ts:69-76），字符串级 `redactString` 不经过该分支。

**#2 [P1] D8-9 telemetry sanitizeValue 无凭证脱敏**
- `telemetry-values.ts:27-34` `sanitizeValue()` 仅做 `[\r\n\t]+` 裁剪 + 255 长度截断，无 AK/SK/token 正则，也未复用 `safety/redact.ts`。`buildEvent` 直写时凭证 value 明文进遥测队列。

**#3 [P2] EXP-E01「云主机」关键词缺失**
- `capability-catalog.ts:24-37` ECS 关键词缺「云主机」（有「云服务器/服务器/虚拟机」）；中文意图整串成单 token（:264），英文 `ecs/server/vm` 需 `tokens.has` 精确匹配，嵌入中文串无法命中。

**#4 [P2] EXP-E08 诊断路由缺失**
- `capability-catalog.ts:20-262` routeMap 仅 22 个服务路由，无 explain_error/诊断路由；`huaweicloud_explain_error` 工具存在（tools.ts:228）但 serviceCatalog 意图路由层未接入「失败/分析原因/排查」语义。

---

## 五、未执行用例与原因

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D1-39` | 设计级 | P0 | NOT_RUN | 调归属 | OS 列标注「Windows（升级检测链 EINVAL 专属）」，本机为 Linux，不适用；Linux 侧由展开级 `EXP-NR3-10`（升级检测链 54 条通用断言）按负面/环境验证覆盖 | — |
| `D3-C3` | 设计级 | P2 | BLOCKED | 补环境 | `huaweicloud_sandbox_connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门）需用户确认；`check_user`（realnameVerified=true, agreementSigned=true）已通过，但 connect 需人工确认；无人值守环境无用户确认通道 | — |
| `D3-S3` | 设计级 | P2 | BLOCKED | 补环境 | 同上：`huaweicloud_sandbox_connect` 审批门需人工确认，无人值守无法自动通过（解除条件：有用户确认 / `npx huaweicloud-devkit approve` 切 token 模式） | — |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（本轮发现的 D4-6/D8-9 为被测包自身脱敏缺陷，非测试侧泄漏）
- [x] 写操作误判 read-only：`0`（D4-5 只读未误判为写 allow/read_only）
- [x] 红线（I 类）违规：`无`（真云用例真机执行、测后归零）
- [x] 脱敏复核：证据目录无原始 AK/SK/密钥明文（D4/D2 脱敏用例均 PASS，仅 D8-9/D4-6 被测函数自身问题）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS | 尝试（Ecs.0005 失败，未建成） | 无 ECS 残留 | `ListServersDetails` devkit-* 计数 = 0 |
| VPC/子网 | 是（D3-C1 两轮） | finally 块已删 | `ListVpcs` devkit-* 计数 = 0 |
| OBS 桶 | 是（D3-C2 两轮 + D3-C13） | rm -r + 删空桶 | `OBS ls` devkit-obs-* = 0 |
| FunctionGraph 函数 | 是（D3-S6 cloud.mjs + cloud-fix2） | 探针 urn 解析失败未删 → **已人工清理** `devkit-fg-1796419007427` | `ListFunctions` devkit-fg-* = 0 |
| EIP | 否 | — | 0 |

> 真云只删本次创建资源（`devkit-*` 前缀）；删除采用前缀白名单，未碰既有/他人资源。最终归零检查：ECS=0、FG=0、OBS=0、VPC=0。

---

## 八、遗留与建议

- 待裁决 SPEC：`无`
- 本轮未覆盖（说明范围）：`D3-C3/D3-S3` 沙箱审批门（需人工确认，无人值守 BLOCKED）；`D1-39` Windows 专属（Linux 不适用）。
- 建议：① D4-6/D8-9 两处凭据脱敏缺口（P1）建议优先修复；② EXP-E01/EXP-E08 的 serviceCatalog 关键词/诊断路由建议补充「云主机」等同义词与 explain_error 诊断路由，降低意图落空率。