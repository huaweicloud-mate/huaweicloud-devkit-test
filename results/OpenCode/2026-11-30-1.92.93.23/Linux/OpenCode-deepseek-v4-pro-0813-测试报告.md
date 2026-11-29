# OpenCode-deepseek-v4-pro-0813 每日测试报告
> **报告名**：`OpenCode-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-11-30 05:07:52（北京时间）
> **执行归档**：`results/OpenCode/2026-11-30-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux`（x86_64） |
| Node / npm / Python | `v22.20.0 / 10.9.3 / 3.12.3` |
| 被测版本（SUT） | `2.0.1-next.1`（npm @next，gitHead `d9687a34`） |
| hcloud | `hcloud` 已配置（`/usr/local/bin/hcloud`，KooCLI 7.2.12） |
| 真云凭证 | `cn-north-4`（AK/SK 已就绪，只读子账号 test001 已就绪） |
| 测试类型 | 源码级探针直调 / MCP 协议真机 / CLI 真机 / 真云 E2E / 沙箱真机 |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：源码级探针（.mjs 直调 npm 全局包 `huaweicloud-devkit@2.0.1-next.1` 编译产物 `plugins/huaweicloud-core/dist/*.js`，含 tools 工具层、risk-rule-engine/safety-policy 安全层、auth/reconcile/credentials 认证层、update-check 升级层、telemetry 遥测层、mcp-protocol/mcp-stdio-transport 协议层）+ MCP 协议真机（spawn `mcp-server.mjs` 收发 JSON-RPC）+ 真云 E2E（hcloud 建删 ECS/VPC/OBS，测后归零）+ 沙箱真机（connect 经审批门 approvedByUser 重试）。vendor gate 通过注入合法 `vendorConfirmed` 文案、审批门通过 ask 态 `approvedByUser:true` 完成确认后实测。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `134 / 5 / 5 / 1 / 1` |
| 通过率（分母 = PASS+FAIL = 139） | `96.4%` |
| P0 / P1 / P2 新增缺陷 | `3 / 1 / 1`（另有 1 条 P2 SPEC-MISMATCH） |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（ECS 未下单成功、VPC/子网/安全组/OBS 桶均建删归零） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `96` | 有证据且通过 PASS 门禁 |
| FAIL | `4` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境阻塞，见阻塞项 |
| SPEC-MISMATCH | `1` | 契约漂移（D1-68） |
| NOT_RUN | `1` | D1-39 Windows 专属，本机 Linux 不适用 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `38` | 有证据且通过 PASS 门禁 |
| FAIL | `1` | 不符预期，根因见缺陷清单（EXP-E01） |
| BLOCKED | `0` | 环境阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单（详尽）

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D4-16` | D4安全 | 命令包裹穿透（sh -c 内层凭证 dump 未拦截） | `risk-rule-engine.js:200` | 历史问题（复核） |
| 2 | P0 | `D4-21` | D4安全 | HCL/IaC broad IAM 制品降级为 warn（未 deny） | `safety/rules/cloud-risk-rules.json:289` | 历史问题（复核） |
| 3 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线（未 init 先 tools/list 不拒绝） | `mcp-stdio-transport.js:168` | 历史问题（复核） |
| 4 | P1 | `EXP-E01` | D10评测 | service_catalog 路由「查询云主机」意图 MISS | `capability-catalog.js:391` | 历史问题（复核） |
| 5 | P2 | `D8-9` | D8质量 | 遥测值 sanitizeValue 不再脱敏 AK/SK/token | `telemetry/telemetry-values.js:21` | 历史问题（复核） |
| 6 | P2·SPEC-MISMATCH | `D1-68` | D1安装 | region 取值优先级与契约相反 | `auth/credential-resolver.js:20` | 历史问题（复核） |

### 根因详情

**#1 [P0] D4-16 命令包裹穿透（sh -c 内层凭证 dump 未拦截）**

- 期望：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` → `decision:'deny'`
- 实际：返回 `{decision:'allow', findings:[]}`；裸形式 `env | grep HW_ACCESS_KEY` 才命中 `hwc-command-env-dump` 返回 `deny`
- 根因：`plugins/huaweicloud-core/dist/risk-rule-engine.js:200`（`evaluateCommandRisk`）直接对整串命令做 stage 匹配，未对 `sh -c`/`eval` 等 shell 包裹做解壳（`safety/unwrap.js` 的 `stripExecutable` 未接入风险引擎）
- 证据：`evidence/D4-16/stdout.log`

**#2 [P0] D4-21 HCL/IaC broad IAM 制品降级为 warn**

- 期望：`evaluateArtifacts([{content:'resource "huaweicloud_iam_policy" "p" { actions = ["*"] }'}])` → `decision:'deny'`
- 实际：返回 `decision:'warn'`（命中 `hwc-iam-wildcard-action`）；同样语义 JSON 形态 `{"Action":"*","Resource":"*"}` 返回 `deny`
- 根因：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json:289` 的 `hwc-iam-admin-policy`（deny）条件仅匹配 JSON IAM policy 形态，HCL/Terraform `huaweicloud_iam_policy` 的 `actions=["*"]` 未映射到 deny 规则
- 证据：`evidence/D4-21/stdout.log`

**#3 [P0] D9-12 initialize 握手协议安全基线**

- 期望：未 `initialize` 先 `tools/list` → `-32600`（Invalid Request）
- 实际：返回全部 40 个工具列表
- 根因：`plugins/huaweicloud-core/dist/mcp-stdio-transport.js:168` 仅对 `initialize` 方法做显式分支，其余方法未经「已初始化」状态门直接派发到 SDK server
- 证据：`evidence/D9-12/stdout.log`

**#4 [P1] EXP-E01 service_catalog 路由「查询云主机」意图 MISS**

- 期望：`serviceCatalog('帮我查一下我账号在华北北京四有哪些云主机')` → `recommendedServices` 含 `ECS`
- 实际：返回 `['Run hcloud --help to list available services.']`（fallback help 文本）
- 根因：`plugins/huaweicloud-core/dist/capability-catalog.js:391` 关键词路由未覆盖「云主机/查云主机」到 ECS 的映射
- 证据：`evidence/EXP-E01/stdout.log`

**#5 [P2] D8-9 遥测值 sanitizeValue 不再脱敏 AK/SK/token**

- 期望：`sanitizeValue` 应移除 AK/SK/token 等敏感值
- 实际：`sanitizeValue('AK=AK123 secret_key=SECRET token=abc123')` 原样返回（仅换行/制表替换 + 截断）
- 根因：`plugins/huaweicloud-core/dist/telemetry/telemetry-values.js:21`（`sanitizeValue`）未接入凭证脱敏逻辑（`safety/redact.js`）
- 证据：`evidence/D8-9/stdout.log`

**#6 [P2·SPEC-MISMATCH] D1-68 region 取值优先级与契约相反**

- 期望：`HUAWEICLOUD_REGION` 优先于 `HW_REGION` 作为默认 region
- 实际：`process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，`HW_REGION` 优先
- 根因：`plugins/huaweicloud-core/dist/auth/credential-resolver.js:20`
- 证据：`evidence/D1-68/stdout.log`

---

## 五、未执行用例与原因（供维护 agent 修改用例）

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | OS 列标注「专属」Windows，本机为 Linux，不适用（结构性豁免，Linux 侧由展开级 EXP-NR3 代表覆盖） |

### BLOCKED

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 |
|---|---|---|---|---|---|
| `D3-C1` | 设计级 | P1 | BLOCKED | 补环境 | ECS CreateServers 订单提交被 billing 拒绝：Ecs.0707 "Can not find product"（账号 BSS 产品目录无该镜像产品映射）。已实测 VPC/子网/安全组创建→删除→归零 全部成功，ECS 到达订单提交层。解除条件：账号开通 ECS 购买产品/开启按需计费 |
| `D3-C3` | 设计级 | P1 | BLOCKED | 补环境 | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——沙箱 connect 经审批门(approvedByUser:true)放行后，调用编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id。解除条件：沙箱编排上游服务恢复可用 |
| `D3-C6` | 设计级 | P1 | BLOCKED | 补环境 | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后上游报错。已实测审批门可透传=true、check_user realnameVerified=true、sign_agreement 走 ASK_CONFIRMATION_REQUIRED。解除条件：沙箱编排上游服务恢复可用 |
| `D3-C7` | 设计级 | P1 | BLOCKED | 补环境 | 跨区域 ap-southeast-3 不在账号项目范围（账号 project 仅 cn-north-4）——ECS 只读返回 Common.0013、EIP 创建返回 VPC.0501。已实测 list_regions 含 ap-southeast-3=true、plan_cli_command 含 --cli-region=true。解除条件：账号开通 ap-southeast-3 项目/region 权限 |
| `D3-S3` | 设计级 | P1 | BLOCKED | 补环境 | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后上游报错，无法预览 URL。解除条件：沙箱编排上游服务恢复可用 |

> 5 项 BLOCKED 均为真·外部依赖（billing 产品配额 Ecs.0707 / 沙箱编排上游 HDKIT_UPSTREAM_ERROR / 跨 region 无项目权限），非假阻塞。本轮已深挖沙箱审批门阻塞：原本 connect 返回 ASK_CONFIRMATION_REQUIRED 被误判为「需用户交互」，实际可经 approvedByUser:true 重试透传，真实根因是沙箱编排上游服务「parameter invalid」。

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D2-11 STS persist 拒绝落盘、D2-4 小写 ak=/sk= 脱敏、D4-26/27 证据脱敏均通过）
- [x] 写操作误判 read-only：`0`（plan_cli_command 写操作 classification.decision=allow，未误判只读）
- [x] 红线（I 类）违规：`0`（真云建删归零，未 mock/未虚标 PASS）
- [x] 脱敏复核：证据目录无原始凭证/未脱敏日志；D8-9 sanitizeValue 脱敏缺失已列缺陷

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| OBS 静态站桶（D3-C2） | 建桶+上传+公网 curl200 | OBS rm -r -f | `OBS ls` 无残留 |
| OBS 静态网站桶（D3-C13） | 建桶+set/get website | OBS rm -f | `OBS ls` 无残留 |
| VPC（D3-S2） | CreateVpc | DeleteVpc | 列表不含本次 name |
| VPC/子网/安全组（D3-C1） | 创建成功 | 全部删除 | ECS 因 billing Ecs.0707 未下单成功，无残留 |

> 真云用例均真机执行并测后删除归零；D3-C1 ECS 到达订单提交层被 billing 拒绝（Ecs.0707），VPC/子网/安全组已建删归零。

---

## 八、遗留与建议

- **SPEC 裁决**：D1-68 region 优先级（HW_REGION vs HUAWEICLOUD_REGION）需维护方裁决采用哪种，并回改用例或实现。
- **2.0.x 重大变更观察（非缺陷）**：① vendor gate（`vendorConfirmed` 必须为引文形式，`HUAWEICLOUD_VENDOR_CHALLENGE=off` 关闭确定性层反弹）；② 审批门从 plan mint token 迁移到 ask 态 run 层（`ASK_CONFIRMATION_REQUIRED`，`approvedByUser:true` 重试执行）；③ 沙箱 connect 经审批门放行后，沙箱编排上游 `POST /open-api-public/v2/devenvs` 持续返回 `HD.97420111 parameter invalid`（真实外部阻塞）。
- **BLOCKED 追溯结论**：5 项 BLOCKED 均为真·外部依赖，非假阻塞；沙箱 3 用例（D3-C3/C6/S3）本轮已从「ASK_CONFIRMATION_REQUIRED（表象）」深挖至「HDKIT_UPSTREAM_ERROR（真实根因）」。全部 BLOCKED 已追一轮，能解必解，无假阻塞。
- **修复建议**：D4-16（接入 `safety/unwrap.js` 对 sh -c 解壳）、D4-21（cloud-risk-rules.json 增补 HCL IAM 形态映射）、D9-12（mcp-stdio-transport 增加 pre-initialize 状态门）、D8-9（sanitizeValue 接入 redact）、EXP-E01（serviceCatalog 增补「云主机→ECS」关键词）。