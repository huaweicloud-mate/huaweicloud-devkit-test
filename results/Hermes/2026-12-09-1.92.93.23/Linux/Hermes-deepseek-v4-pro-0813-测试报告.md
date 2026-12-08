# Hermes-deepseek-v4-pro-0813 每日测试报告

> **报告名**：`Hermes-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：`2026-12-09 05:21:00`（北京时间）
> **执行归档**：`results/Hermes/2026-12-09-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（无 P0 缺陷）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `Hermes` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux aarch64`（6.8.0-106-generic） |
| Node / npm / Python | `Node v22.20.0` / `npm 10.9.3` / `Python 3.11` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.1`（npm latest，gitHead `33770c9c`，PR #1226） |
| 工具全集 | `63`（`tools.mjs` TOOL_DEFINITIONS） |
| 真云凭证 | `cn-north-4`（AK/SK + 只读子账号 test001） |
| 测试类型 | 源码级探针 / 真机 CLI / MCP 协议 / 真云 E2E |
| daily 基础用例 | 设计级 107 / 展开级 43 |

> **执行方法**：源码级探针直调 `dist/*` 导出函数（judgeUpdate/redactString/sanitizeValue/serviceCatalog/classifyTextCommand 等），决策与结果落 `evidence/<case-id>/stdout.log`；CLI 真机执行（doctor/status）；MCP 协议 stdio 客户端握手校验；真云 E2E 用 `hcloud` 真机建删资源（ECS/OBS/FunctionGraph）并归零验证。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `150`（设计级 107 + 展开级 43） |
| 已执行 | `149`（NOT_RUN 1 为 Windows 专属 P0，Linux 由 EXP-NR3-10 代表覆盖） |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `143 / 4 / 2 / 0 / 1` |
| 通过率（分母 = PASS+FAIL = 147） | `97.3%` |
| P0 / P1 / P2 新增缺陷 | `0 / 3 / 1` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零（含本次失败尝试的遗留资源已补清）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `102` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | D4-6（admin-pass 明文残留）、D8-9（sanitizeValue 未脱敏） |
| BLOCKED | `2` | D3-C3 / D3-S3（沙箱审批门需人工确认） |
| SPEC-MISMATCH | `0` | - |
| NOT_RUN | `1` | D1-39（Windows 专属 P0，Linux 由 EXP-NR3-10 覆盖） |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `41` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | EXP-E01（云主机路由未命中）、EXP-E08（explain_error 路由缺失） |
| BLOCKED | `0` | - |
| SPEC-MISMATCH | `0` | - |
| NOT_RUN | `0` | - |
| **合计** | **`43`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 缺陷描述 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|
| 1 | P1 | `D4-6` | --admin-pass 标志形态命令未脱敏（admin 明文密码残留） | `safety/redact.ts:25` | 历史复现 |
| 2 | P2 | `D8-9` | telemetry sanitizeValue 未剥离 AK/SK/token（遥测明文泄露） | `telemetry/telemetry-values.ts:27-34` | 历史复现 |
| 3 | P1 | `EXP-E01` | serviceCatalog 未识别「云主机」查询意图（路由落空） | `capability-catalog.ts:32-34` | 历史复现 |
| 4 | P1 | `EXP-E08` | serviceCatalog 无诊断意图路由（explain_error 未接入路由） | `capability-catalog.ts:22-262` | 历史复现 |

### 根因详情

**#1 [P1] D4-6 --admin-pass 标志形态命令未脱敏**
- 期望：`redactString("hcloud ecs CreateServer --admin-pass MyPwd123")` 输出不含 `MyPwd123` 明文
- 实际：仅 `adminPass=value` / `"adminPass":"..."` 形态脱敏，`--admin-pass MyPwd123` 空格式分隔形态原样保留
- 根因：`plugins/huaweicloud-core/src/safety/redact.ts:25` —— `SECRET_KEY_VALUE_RE` 要求密钥后紧跟 `=`/`:`，标志形态无分隔符命中不了
- 证据：`evidence/D4-6/stdout.log` + `evidence/D4-6/stdout.txt`

**#2 [P2] D8-9 sanitizeValue 未剥离 AK/SK/token**
- 期望：`sanitizeValue("AK=...")` 返回 `<redacted>`
- 实际：原样返回，无任何 AK/SK/token 脱敏正则
- 根因：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-34` —— 仅做换行裁剪与长度截断，未复用 `safety/redact.ts`
- 证据：`evidence/D8-9/stdout.log` + `evidence/D8-9/stdout.txt`

**#3 [P1] EXP-E01 云主机意图路由落空**
- 期望：`intent="帮我查一下我账号在华北北京四有哪些云主机"` 命中 ECS
- 实际：返回空兜底 `["Run hcloud --help to list available services."]`
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:32-34` —— ECS 关键词缺「云主机」
- 证据：`evidence/EXP-E01/stdout.log` + `evidence/EXP-E01/stdout.txt`

**#4 [P1] EXP-E08 诊断意图路由缺失**
- 期望：`intent="我的ECS启动失败了 帮我分析原因"` 路由到 explain_error/诊断
- 实际：返回空兜底；`huaweicloud_explain_error` 工具已注册但路由层未接入
- 根因：`plugins/huaweicloud-core/src/capability-catalog.ts:22-262` —— routeMap 无诊断/失败分析路由
- 证据：`evidence/EXP-E08/stdout.log` + `evidence/EXP-E08/stdout.txt`

---

## 五、未执行用例与原因

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 | 改用例建议 |
|---|---|---|---|---|---|---|
| `D1-39` | 设计级 | P0 | NOT_RUN | 调归属 | Windows 专属（升级检测链 EINVAL 专属），本机 Linux 不适用；Linux 侧由展开级 EXP-NR3-10（queryDistTags* 存在性 + 负面/环境验证）代表覆盖 | 无需改（OS 列已标注「专属」，展开级预筛已按 OS 归属） |
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED（审批门）需人工确认，check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门 | 解除条件：有用户确认 / 切 token 模式执行 approve |
| `D3-S3` | 设计级 | P1 | BLOCKED | 补环境 | 同上（sandbox_connect 审批门需人工确认） | 解除条件：有用户确认 / 切 token 模式执行 approve |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D2-4/D4-27/D4-26 脱敏路径均 PASS，D4-6/D8-9 为脱敏覆盖缺口缺陷本身，未发生实际明文外发事件）
- [x] 写操作误判 read-only：`0`（D4-5 写命令未被误判只读；D4-4 12 类写动词均进审批门）
- [x] 红线（I 类）违规：`无`
- [x] 脱敏复核：`通过`（hook 三工具 D4-1/2/3/4/5/9/15/16/21/22 均按 deny/warn/allow 正确拦截，findings.evidence 与 run_readonly 输出均脱敏）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 是（c6.large.2 2C4G + 自建 VPC + 子网） | 已删 | `ListServersDetails --name=devkit-e2e count=0`；VPC/子网已删 |
| OBS（D3-C2） | 是（devkit-obs-\* 桶 + index.html） | 已删 | `obs ls` 确认 NoSuchBucket |
| FunctionGraph（D3-S6） | 是（devkit-fg-\* Python 函数） | 已删 | `ListFunctions` 无 devkit-fg-\* 残留 |
| 遗留清理 | - | 已补清 | cloud.mjs 失败尝试遗留 devkit-e2e-\* VPC+子网、devkit-fg-\* 函数均已补齐删除归零 |

> 真云只删本次创建资源；删除前按 `devkit-` 前缀盘点，禁删既有/他人资源（tctest-\* 等其他客户端资源未触碰）。

---

## 八、遗留与建议

- 4 项缺陷（D4-6 / D8-9 / EXP-E01 / EXP-E08）均命中历史 issue，本次为复核确认仍复现，未重复提单（详见 `HISTORY_LINKS.md`）。
- BLOCKED 2 项（D3-C3 / D3-S3）为沙箱审批门在无人值守环境无法自动通过，属真·外部依赖（需人工确认动作），本次如实标 BLOCKED 并写四要素原因。
- 建议：上游修复 4 项历史缺陷后，预期 D4-6/D8-9 两项脱敏缺口与 EXP-E01/EXP-E08 两项中文路由缺口可转 PASS。