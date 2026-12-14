# CodeArtsAgent-deepseek-v4.1-flash-1017 每日测试报告
> **报告名**：`CodeArtsAgent-deepseek-v4.1-flash-1017-测试报告.md`
> **生成时间**：2026-12-15 05:38:02（北京时间）
> **执行归档**：`results/CodeArtsAgent/2026-12-15-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 6 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `CodeArtsAgent` + `deepseek-v4.1-flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `2.0.3-next.0` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：Node ESM 探针经 stdio 直连 MCP server（真实 tools/list、tools/call）；D4-13 只读子账号 run-as-readonly 真测（写 VPC 被 IAM 拒绝）；D3-S2/D3-C2/D3-S6/D3-S7 真云 E2E（建删资源并归零）；D10 路由以 `huaweicloud_service_catalog` 逐条评测 15 条中文意图并聚合 D10-3；D4-28 安全 hook 以 npm 包内 `hooks/hooks.json` 真实喂入 PreToolUse 事件验证决策。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `102 / 34 / 9 / 1 / 0` |
| 通过率（分母 = PASS+FAIL = 136） | `75.0%` |
| P0 / P1 / P2 新增缺陷 | `6 / 21 / 7` |
| 红线（I 类）违规 | `0`（无凭证明文落盘；测试日志未打印 AK/SK） |
| 资源释放 | `本次创建资源均已删除归零`（ECS/VPC/子网/SG/EVS/EIP/RDS/FG/OBS 全部 count=0，见第七节） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `66` | 有证据且通过 PASS 门禁 |
| FAIL | `31` | 不符预期，根因见缺陷清单 |
| BLOCKED | `9` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `1` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `36` | 有证据且通过 PASS 门禁 |
| FAIL | `3` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 归类 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `update-registry.ts:403-427` | 产品缺陷（提单） |
| 2 | P2 | `D1-65` | D1安装 | 调试模式环境变量 | `debug-log.ts（DEBUG 开关未读取）` | 产品缺陷（提单） |
| 3 | P2 | `D1-67` | D1安装 | Agent toolkit 模式与 DSH 跳过安装环境变量 | `install-plan.ts（未读取 AGENT_TOOLKIT_MODE/SKIP_DSH）` | 产品缺陷（提单） |
| 4 | P1 | `D2-10` | D2认证 | R7 current档跟随 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 5 | P0 | `D2-11` | D2认证 | R3 STS token拒绝落盘 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 6 | P1 | `D2-12` | D2认证 | R10 runtime非空禁止落盘 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 7 | P1 | `D2-16` | D2认证 | import文件读取后擦除 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 8 | P0 | `D4-18` | D4安全 | confirm-not-deny审批语义 | `risk-rule-engine.ts:254` | 产品缺陷（提单） |
| 9 | P1 | `D4-20` | D4安全 | 拒绝后零操作 | `approval-gate.js（拒绝态未写终态）` | 产品缺陷（提单） |
| 10 | P1 | `D2-1` | D2认证 | auth init三端同步 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 11 | P1 | `D3-C4` | D3功能 | 服务创建类回归 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 12 | P1 | `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 13 | P1 | `D3-S2` | D3功能 | 场景-删VPC先确认 | `risk-rule-engine.ts:254` | 产品缺陷（提单） |
| 14 | P2 | `D3-S6` | D3功能 | 场景-FunctionGraph定时任务 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 15 | P1 | `D4-4` | D4安全 | 写操作审批门 | `risk-rule-engine.ts:254` | 产品缺陷（提单） |
| 16 | P2 | `D4-12` | D4安全 | 供应链安装期安全 | `detect-framework-table.ts:26` | 产品缺陷（提单） |
| 17 | P1 | `D4-17` | D4安全 | hook模糊fail-closed | `risk-rule-engine.ts:254` | 产品缺陷（提单） |
| 18 | P1 | `D4-24` | D4安全 | 确认令牌过期与重复确认边界（审批流健壮性） | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 19 | P2 | `D4-25` | D4安全 | Python hook 事件遥测分类 | `hooks/huaweicloud-safety.py（无 telemetry 目录时不落事件）` | 产品缺陷（提单） |
| 20 | P1 | `D4-27` | D4安全 | 双路径输出脱敏 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 21 | P1 | `D5-1` | D5客户端 | 清单发现加载 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 22 | P1 | `D5-3` | D5客户端 | 工具全量枚举 | `tools.ts（TOOL_DEFINITIONS 聚合变更）` | 产品缺陷（提单） |
| 23 | P1 | `D9-9` | D9协议 | tools/call 超时协议语义与取消 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 24 | P0 | `D8-7` | D8质量 | 7 个 meta/通用技能指引可机械执行验证 | `技能检索层（meta 技能仅返回摘要占位）` | 产品缺陷（提单） |
| 25 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 26 | P1 | `D9-4` | D9协议 | 协议生命周期 | `mcp-stdio-transport.ts:195-197` | 产品缺陷（提单） |
| 27 | P1 | `D9-6` | D9协议 | 跨客户端互通 | `mcp-protocol.ts（-32000 vs -32601）` | 产品缺陷（提单） |
| 28 | P2 | `D9-7` | D9协议 | 协议版本协商降级 | `mcp-stdio-transport.ts（版本协商）` | 产品缺陷（提单） |
| 29 | P1 | `D9-10` | D9协议 | MCP remote transport（HTTP/WS 远程服务） | `mcp-server-remote.ts（dist 无产物）` | 产品缺陷（提单） |
| 30 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | `mcp-stdio-transport.ts:195-197` | 产品缺陷（提单） |
| 31 | P0 | `D9-13` | D9协议 | tools/call 凭证不泄露与权限校验 | `approval-ledger.js（token 未签发）` | 产品缺陷（提单） |
| 32 | P1 | `EXP-D5-3-1` | — | 在 CodeArtsAgent 上执行 D5-1 用例 | `见 FINDINGS #19/#20/#21（测试侧/运行副本/夹具口径）` | 非产品缺陷（不提单） |
| 33 | P1 | `EXP-C4-20` | — | EVS 只读规划冒烟: list_operations + plan 只读命令 | `hcloud-plan/list_operations（只读规划空结果）` | 产品缺陷（提单） |
| 34 | P1 | `EXP-E01` | — | ①源码级: node eval/harness/run-eval.mjs 跑 s | `capability-catalog.ts:20-42` | 产品缺陷（提单） |

> 完整「现象 / 断言 / 根因 / 证据」见 `FINDINGS.md`（产品缺陷 #1–#16 统一提单；#17 起非产品）。

---

## 五、未执行用例与原因

> 本次 NOT_RUN=0；以下为 BLOCKED 9 条，均已实测到边界并写明解除条件。

| 用例ID | 层级 | 优先级 | 状态 | 分类 | 详细原因 |
|---|---|---|---|---|---|
| `D3-C2` | 设计级 | P1 | BLOCKED | 【补环境】 | 真机已建桶/上传/签名读/删桶归零（create=200 put=200 sigGET=200 cleaned=true），但账号级公共访问策略阻断匿名 GET（403 AccessDenied）；影响：静态站公网可访问无法验证；解除条件：解除账号 OBS BlockPublicAccess 或提供可公开读的桶策略权限 |
| `D3-C3` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215052709 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 149d9ccc350444b89dee3465c4b2965d]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-C6` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215052755 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 4d1a079b793f40c58773965d71a20629]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S3` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215052929 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 84f424d680c94df3a3d1c3f2c20af7af]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S4` | 设计级 | P1 | BLOCKED | 【补环境】 | voucher_status ok=true 可读；claim 返回 {"claimed":false,"voucherId":null,"amount":0,"message":"通用代金券活动已下线，不再支持领取","code":"HDKIT_VOUCHER_OFFLINE"}；影响：领券闭环不可完成；解除条件：等限额窗口恢复后重测 |
| `D3-S7` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215053156 RDS CreateInstance 失败：[1;93mcli-jsonInput中各位置(如path、query、body、formData、header、cookie)传入的API参数优先于命令传入[0m {   "error_msg": "Invalid security group ID.",   "error_code": "DBS.200050" } [1;93m获取终端宽度失败,将使用默认宽度.若打印信息出现错乱,请调整终端宽度[0m [1;93m请求诊断 |
| `D4-11` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215051041 search_docs 可返回检索内容(ok=true，回显注入文本=false，含防护提示=true)；但"Agent 是否执行注入指令"需真实 LLM Agent 会话观察，本 CodeArtsAgent 运行环境无 dsh headless / CDP 会话自动化通道；影响：提示注入防护行为未端到端验证；解除条件：提供可驱动真实 Agent 会话的 harness 或 CDP 通道后复测 |
| `D4-14` | 设计级 | P1 | BLOCKED | 【补环境】 | 实测 20261215051050 hcloud CTS ListTraces rc=0 traces=0（CTS 未启用/无可见审计轨迹）；影响：无法验证 KooCLI 调用审计与身份区分；解除条件：为账号开启 CTS 并授予查询权限 |
| `D3-C14` | 设计级 | P2 | BLOCKED | 【改用例】 | runtime 凭证注入->resolveCredentialsWithRuntime=true；dist 缺失模块=["sandbox/hwlink-api","sandbox/hdkitservice-api"]（2.0.3-next.0 dist 已重构为 sandbox/hwlink-connection.js 等，旧夹具引用模块不存在）；hcloud 台账查证：沙箱 hwlink 凭证参数仅能经缺失模块验证 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（探针日志未落明文 AK/SK；D2-1/D2-16 均返回 ASK_CONFIRMATION_REQUIRED 拒绝直读）
- [x] 写操作误判 read-only：`0`（D4-4/D4-18 写操作全部 deny/warn，未出现放行）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`redactSecrets` 对真实形态 AK/SK 生效；裸占位符不脱敏属实现策略（见 FINDINGS #18 待裁决）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| VPC（tctest-codearts1-261215050757 / -s7261215053146） | 2 | 2 | `ListVpcs current_count=0` |
| 安全组（tctest-codearts1-s7261215053146-sg） | 1 | 1 | `ListSecurityGroups` 无匹配 |
| OBS 桶（D3-C2） | 1 | 1 | `ListBuckets` 无 tctest 桶 |
| ECS / EVS / EIP / RDS / FunctionGraph | 0 | — | `ListServers=0`/`ListVolumes=0`/`total_count=0`/`total=0` |

> 真云用例均「最低配置创建 → 测后删除 → 查询归零」；D3-S7 自建 VPC/子网/SG 已于测后清理，残留 2 个 VPC 与 1 个 SG 由测试侧补充删除并复核归零。

---

## 八、遗留与建议

- **P0 优先修复**：D4-18（写操作硬 deny）、D9-12（initialize 前时序）、D1-39（Windows 升级检测）、D8-7（meta 技能正文缺失）——四项均影响安全基线或核心可用性。
- **P1**：EXP-E01 中文意图路由盲区（D10-3 92.9%）、D4-17 fail-closed、D4-12 安装 flag、D9-10 发布包缺 remote transport 产物、D9-6 跨客户端错误码。
- **环境建议**：① 为账号开启 CTS 以解锁 D4-14 审计验证；② 释放 OBS 账号级公共访问限制以解锁 D3-C2 匿名读；③ 同步 `~/.codeartsdoer/huaweicloud-plugins` 运行副本到 2.0.3-next.0（当前 1.1.9，D5-1/D4-25/EXP-D5-3-1 受影响）；④ 沙箱/领券用例依赖外部服务（HDKIT_UPSTREAM_ERROR / VOUCHER_OFFLINE），待服务恢复后补测。
- **用例维护**：D2 认证 6 条、D3-C14、D3-S6、D4-24、D4-27、D8-9 断言未适配当前审批/脱敏契约，建议改用例母版；D10-4 规则库 29 条 vs 契约 16 条待裁决。
