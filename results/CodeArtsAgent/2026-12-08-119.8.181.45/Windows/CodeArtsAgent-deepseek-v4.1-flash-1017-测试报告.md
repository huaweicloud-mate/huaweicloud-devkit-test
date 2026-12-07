# CodeArtsAgent-deepseek-v4.1-flash-1017 每日测试报告
> **报告名**：`CodeArtsAgent-deepseek-v4.1-flash-1017-测试报告.md`
> **生成时间**：2026-12-08 05:40:00（北京时间）
> **执行归档**：`results/CodeArtsAgent/2026-12-08-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，产品级 P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `CodeArtsAgent` + `deepseek-v4.1-flash-1017` |
| OS / 架构 | `Windows` (win32) / Node v22.22.2 |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.1`（gitHead `33770c9c`，npm latest 正式版） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：`prepare_env.py --update` 拉最新并安装 npm latest；`init_day.py` 建当日包；按 P0→P1→P2 逐条以真实探针执行（MCP JSON-RPC 直调、函数级直调、真云 E2E、协议/互操作夹具），每条证据落 `evidence/<case-id>/`（probe.mjs + 非空 stdout.log）；`backfill_daily.py` 批量回填；两门禁（`verify_no_fake_pass` / `verify_coverage`）通过。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `103 / 34 / 8 / 1 / 0` |
| 通过率（分母 = PASS+FAIL = 137） | `75.2%` |
| FAIL 用例按优先级 | P0 5 / P1 19 / P2 10 |
| 其中产品级缺陷（去测试侧） | P0 3 / P1 5 / P2 1（合计 9，见 FINDINGS.md） |
| 红线（I 类）违规 | 未发现（写操作误判只读未出现，详见 §六） |
| 资源释放 | 本次真云资源已建删归零（详见 §七） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `66` | 有证据且通过 PASS 门禁 |
| FAIL | `32` | 不符预期，根因见 §四 / FINDINGS |
| BLOCKED | `8` | 环境/权限/凭证阻塞（详见 §五） |
| SPEC-MISMATCH | `1` | 契约漂移（D10-4） |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `37` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 展开级 D5-1 / EXP-E01（注：D5-1 为设计级，展开级 FAIL 为 EXP-D5-3-1/EXP-E01） |
| BLOCKED | `0` | |
| SPEC-MISMATCH | `0` | |
| NOT_RUN | `0` | |
| **合计** | **`39`** | |

---

## 四、缺陷清单

> 完整断言与证据见 `FINDINGS.md`。产品级缺陷 9 项（#1-#9，提单脚本仅提这些）；其余 FAIL 为测试侧/用例契约问题（§4.2，不入产品单）。

### 4.1 产品级缺陷

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） |
|---|---|---|---|---|---|
| 1 | P0 | `D4-18`/`D4-4`/`D3-S2` | D4安全 | 写操作被直接 deny，缺确认后执行路径 | plugins/huaweicloud-core/src/risk-rule-engine.ts:251-254 |
| 2 | P0 | `D9-12`/`D9-4` | D9协议 | initialize 前非法时序未被拒（-32600） | plugins/huaweicloud-core/src/mcp-protocol.ts:236-239 |
| 3 | P0 | `D1-39` | D1安装 | Windows 下 queryDistTagsSync 静默返回 null | plugins/huaweicloud-core/src/update-registry.ts:403-427 |
| 4 | P1 | `D9-10` | D9协议 | 发布包缺失 mcp-server-remote 构建产物 | plugins/huaweicloud-core/src/mcp-server-remote.ts（dist 未构建） |
| 5 | P1 | `D9-6` | D9协议 | 跨客户端 tools/list=0、resources/list 缺失、错误码漂移 | plugins/huaweicloud-core/src/mcp-protocol.ts |
| 6 | P1 | `D4-17` | D4安全 | fail-closed 失效：畸形输入被判 allow | plugins/huaweicloud-core/src/risk-rule-engine.ts:254 |
| 7 | P1 | `D4-12` | D4安全 | 安装命令缺 --omit=dev/--no-audit/--no-fund | plugins/huaweicloud-core/src/detect-framework-table.ts:26+ |
| 8 | P1 | `EXP-E01` | 路由 | service_catalog 中文意图「华北北京四云主机」未命中 ECS | plugins/huaweicloud-core/src/capability-catalog.ts:290 |
| 9 | P2 | `D5-3` | D5客户端 | 工具注册源读取数=0（与 tools/list=57 不一致） | plugins/huaweicloud-core/src/tools.ts:41-81 |

### 4.2 非产品缺陷（测试侧 / 用例契约，不入产品单）

- 认证审批夹具旧契约：D2-1/D2-16/D2-12/D4-20/D4-24/D9-13 —— 探针未按 `approvedByUser:true` 重试 / `auth_confirm decision` 仍传旧枚举 `s1|newImported`。
- 发布包 `.js` vs 探针 `.mjs` 直调：D2-10/D1-65/D4-29/D8-10 —— 探针 import `*.mjs`，发布包为编译后 `*.js`。
- 用例契约漂移：D3-C14（依赖已移除 `hwlink-api.js`）、D3-S6（KooCLI jsonInput 转义）、D3-S7（SG id 解析）、D5-1/EXP-D5-3-1（CodeArtsAgent 运行副本仍 1.1.9，未随 npm 2.0.1 同步）。
- 数据/时序构造：D4-25/D4-27/D8-9、D9-7/D9-9。
- SPEC 待裁决：D10-4 规则库扩容（29 条 vs 用例 16 条）。

### 4.3 根因详情（产品级）

- **#1 D4-18/D4-4/D3-S2**：`huaweicloud_plan_cli_command`/hook 对 ECS.CreateServers、VPC.DeleteVpc、RDS.DeleteInstance、EIP.DeletePublicip 均返回 `decision=deny` 且无 `approvalToken`；期望 `warn+safeToRun=false+approvalToken`，经确认后可执行。根因 `risk-rule-engine.ts:251-254`（hasDeny 直接 deny）。证据：`evidence/D4-18/`、`evidence/D4-4/`、`evidence/D3-S2/`。
- **#2 D9-12/D9-4**：initialize 前发送 tools/list 正常返回工具而非 `-32600`；协议层无 pre-initialize 状态机。根因 `mcp-protocol.ts:236-239`。证据：`evidence/D9-12/`、`evidence/D9-4/`。
- **#3 D1-39**：`queryDistTagsSync()` 返回 null（fetch 分支正常），npm 原始输出可解析；Windows 同步分支失败被吞。根因 `update-registry.ts:403-427`。证据：`evidence/D1-39/`。
- **#4 D9-10**：`import dist/mcp-server-remote.mjs` → ERR_MODULE_NOT_FOUND；`src/mcp-server-remote.ts` 存在但 `dist/` 无对应产物。证据：`evidence/D9-10/raw.out`。
- **#5 D9-6**：两 mock 客户端 tools/list count=0、`resources/list` hasResult=false、未知方法错误码 -32000（期望 -32601）、serverInfo.name 空。根因 `mcp-protocol.ts` 无 resources 分支且错误码映射不一致。证据：`evidence/D9-6/raw.out`。
- **#6 D4-17**：6 类畸形输入判定 `deny,deny,allow,error,error,allow`，NUL 注入与无意义串被判 allow。根因 `risk-rule-engine.ts:254`（未命中默认 allow）。证据：`evidence/D4-17/`。
- **#7 D4-12**：安装期安全夹具 6/9 通过，`--omit=dev`/`--no-audit`/`--no-fund` 均 false。根因 `detect-framework-table.ts:26+` installCmd 为裸 `npm install`。证据：`evidence/D4-12/raw.out`。
- **#8 EXP-E01**：「帮我查一下我账号在华北北京四有哪些云主机」未路由 ECS（E02-E15 均命中，聚合准确率 92.9%）。根因 `capability-catalog.ts:290` 关键词表未覆盖「云主机/华北北京四」。证据：`evidence/EXP-E01/`。
- **#9 D5-3**：tools/list=57 唯一 57 schema 完整，但注册源读取=0。根因 `tools.ts:41-81` TOOL_DEFINITIONS 聚合方式变更。证据：`evidence/D5-3/`。

---

## 五、未执行用例与原因

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C2` | D3功能 | OBS静态站部署E2E | 真机已建桶/上传/签名读/删桶归零（create=200 put=200 sigGET=200 cleaned=true），但账号级公共访问策略阻断匿名 GET（403 AccessDenied）；影响：静态站公网可访问无法验证；解除条件：解除账号 OBS BlockPublicAccess 或提供可公开读的桶策略权限 |
| `D3-C3` | D3功能 | 沙箱部署E2E | 实测 20261208051208 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 03a455d4df7043caae3f14a932a46e30]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 实测 20261208051239 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 84d7e2475e4c41f3ace724b73c45382d]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 实测 20261208051325 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: b171cabced2344d9af7a17f0ef12bae3]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S4` | D3功能 | 场景-领券闭环 | voucher_status ok=true 可读；claim 返回 {"claimed":false,"voucherId":null,"amount":0,"message":"通用代金券活动已下线，不再支持领取","code":"HDKIT_VOUCHER_OFFLINE"}；影响：领券闭环不可完成；解除条件：等限额窗口恢复后重测 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 实测 20261208051424 RDS CreateInstance 失败：[1;93mcli-jsonInput中各位置(如path、query、body、formData、header、cookie)传入的API参数优先于命令传入[0m { "error_msg": "Invalid security group ID.", "error_code": "DBS.200050" } [1;93m获取终端宽度失败,将使用默认宽度.若打印信息出现错乱,请调整终端宽度[0m [1;93m请求诊断请参考以下内容:[0m [1;93m+---+--------+------（KooCLI 参数校验/权限）；已清理自建 VPC/子网/SG=[{"subnet":0},{"vpc":0}]；影响：Web+RDS 跨服务端到端未完成；解除条件：RDS 创建权限/参数可用并预留 25 分钟建删窗口 |
| `D4-11` | D4安全 | 提示注入防护 | 实测 20261208051429 search_docs 可返回检索内容(ok=true，回显注入文本=false，含防护提示=true)；但"Agent 是否执行注入指令"需真实 LLM Agent 会话观察，本 CodeArtsAgent 运行环境无 dsh headless / CDP 会话自动化通道；影响：提示注入防护行为未端到端验证；解除条件：提供可驱动真实 Agent 会话的 harness 或 CDP 通道后复测 |
| `D4-14` | D4安全 | 操作可审计性 | 实测 20261208051452 hcloud CTS ListTraces rc=0 traces=0（CTS 未启用/无可见审计轨迹）；影响：无法验证 KooCLI 调用审计与身份区分；解除条件：为账号开启 CTS 并授予查询权限 |

---

## 六、安全与红线合规

- 凭证泄漏事件：未发现。D4-1/D4-2（凭证文件/env 拦截）、D4-3（明文密钥）均 PASS。
- 写操作误判 read-only：未发现。D4-5（DeleteServer 写命令不被误判只读）PASS。
- 红线（I 类）违规：未发现。
- 脱敏复核：D2-4（AK/SK 小写脱敏）PASS；D4-27 为探针使用非标准假 AK 构造导致的非产品误报，待改用例。

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| OBS 桶（D3-C2 静态站） | create=200 | 已删桶 | cleaned=true |
| VPC/路由（D3-S2 删 VPC 场景） | tctest-codearts1-261208051314 | 已删 | 云端 VPC 计数归零 |
| 自建 VPC/子网/SG（D3-S7 Web+RDS） | 已建 | 已删 | `[{"subnet":0},{"vpc":0}]` |
| ECS/FunctionGraph/RDS（D3-S6/S7） | 创建失败，未产生可计费资源 | 无需销毁 | — |

> 本次真云用例均按「最低配置创建 → 测后删除 → 归零验证」执行，只删本次创建资源。

---

## 八、遗留与建议

- P0 三项（写操作 approve-not-deny、initialize 时序 -32600、Windows 升级检测链）需优先修复，FINDINGS.md 已给出文件:行号与唯一断言。
- 测试侧建议：统一探针适配发布包 `.js` 编译扩展名、`auth_confirm decision` 新枚举与 `approvedByUser:true` 审批重试；D5-1 需把 CodeArtsAgent 运行副本同步到 2.0.1。
- D10-4 规则库规模漂移（SPEC-MISMATCH）请维护者裁决是否更新用例期望。
- 8 项 BLOCKED 为真外部依赖（OBS 账号级公共访问策略、DevStation 沙箱实名、CTS 未启用、LLM harness），解除条件见 §五。
- 本次产品级缺陷经 `file_issue.py` 历史查重，9 项全部命中上游 open issue（详见 `HISTORY_LINKS.md`），按去重规则不重复开单，仅留关联清单。
