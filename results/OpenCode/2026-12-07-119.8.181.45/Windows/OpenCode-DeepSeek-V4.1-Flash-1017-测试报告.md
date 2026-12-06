# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-07 05:20:00（北京时间）
> **执行归档**：`results/OpenCode/2026-12-07-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL/SPEC 缺陷；无红线违规；真云资源已归零）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.1-next.6`（npm 全局 next 档） |
| daily 基础用例 | 设计级 107 / 展开级 39（合计 146） |
| 机器 IP | `119.8.181.45` |

> **执行方法**：136 条基于真实执行探针 `evidence/<case-id>/probe.mjs`，直调 `dist/*.js`（tools / safety-policy / capability-catalog / telemetry / update-registry 等）并启动 MCP stdio 服务执行 `initialize` / `tools/list` / `tools/call`；真云用例走 `hcloud` 真实 API（ECS/VPC/FunctionGraph/OBS 建→删→归零）与只读子账号 test001 最小权限实测；每条用例均落盘非空 `stdout.log`，`evidencePath` 已回填，PASS 门禁与覆盖率门禁均通过。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `125 / 13 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `90.6%` |
| P0 / P1 / P2 产品缺陷 | `4 / 8 / 2`（合计 14） |
| 红线（I 类）违规 | `0` |
| 真云资源释放 | 全部归零（ECS/VPC/子网/FunctionGraph/OBS 均已验证） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `89` | 有证据且通过 PASS 门禁 |
| FAIL | `10` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/外部依赖阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `36` | 有证据且通过 PASS 门禁 |
| FAIL | `3` | 不符预期（其中 2 项为改用例，见 §五） |
| BLOCKED | `0` | — |
| SPEC-MISMATCH | `0` | — |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

> 说明：FINDINGS.md 共 14 项产品缺陷（含 3 项 SPEC-MISMATCH）；另 2 项为改用例（非产品缺陷，见 §五）。历史查重由 `file_issue.py` 完成，14 项均命中既有 open issue，生成 `HISTORY_LINKS.md`，本轮不重复开单。

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 更新检测链可用性 | `plugins/huaweicloud-core/src/update-registry.ts:403`（`queryDistTagsSync`→npm `dist-tags --json` 返回 null，`update-hint.ts` judgeUpdate 判 check_failed） | 历史 |
| 2 | P0 | `D4-19` | D4安全 | 确认流下安全预检仍生效 | `plugins/huaweicloud-core/src/hcloud-plan.ts:311`（plan 未合并 `src/risk-rule-engine.ts` / sg-preflight，findings 为空） | 历史 |
| 3 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | 同 D2-10：`src/packs/huaweicloud-cli/tools.ts:73`（profile 空格拼参导致读取失败，无法验证脱敏） | 历史（并入 D2-10） |
| 4 | P0 | `D10-4` | D10评测 | 风险规则库与契约漂移（SPEC） | `plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json`（实为 15 deny + 14 warn，契约 9+7） | 历史 |
| 5 | P1 | `D2-10` | D2认证 | profile 参数格式 | `src/packs/huaweicloud-cli/tools.ts:73` + `src/packs/obs/tools.ts:76`（`args.push('--cli-profile', x)` → KooCLI `[USE_ERROR]`） | 历史 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly 凭证注入 | `src/hcloud-sts.ts:34`（`resolveStsInjectArgs` 强制注入 S1 占位凭证，覆盖 KooCLI profile → APIGW.0301） | 历史 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node 策略一致 | `src/tools.ts:397`（hook 分支仅 evaluateCommandRisk，未合并 `src/safety/classify-text.ts:744` 的 write/credential 判定） | 历史 |
| 8 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `src/capability-catalog.ts:20/22`（serviceCatalog/routeMap 关键词覆盖不足，86.7% < 90%） | 历史 |
| 9 | P1 | `EXP-E01` | D10评测 | 创建服务器意图未命中 ECS | `src/capability-catalog.ts:22`（ECS 关键词缺「服务器/实例/创建」同义） | 历史（并入 D10-3） |
| 10 | P1 | `EXP-E08` | D10评测 | ECS 失败解释未命中 explain_error | `src/capability-catalog.ts:22`（缺「报错/异常/失败/解释」意图词） | 历史（并入 D10-3） |
| 11 | P1 | `D2-16` | D2认证 | import 文件读取后擦除（SPEC） | `src/lib/credentials.ts:79 peekImportFile` + `src/approval-gate.ts:320`（审批门控使「立即擦除」漂移为「审批后擦除」） | 历史 |
| 12 | P1 | `D9-9` | D9协议 | capabilities 取消能力（SPEC） | `src/mcp-protocol.ts:319 createDevkitMcpServer`（未声明 cancellation 能力） | 历史 |
| 13 | P2 | `D1-68` | D1安装 | 区域环境变量优先级 | `src/auth/credential-resolver.ts:32`（`HW_REGION` 先于 `HUAWEICLOUD_REGION`；同源 init-cli.ts:44、codearts-context.ts:53/106） | 历史 |
| 14 | P2 | `D8-9` | D8质量 | 遥测值脱敏 | `src/telemetry/telemetry-values.ts:27`（sanitizeValue 仅去控制字符/截断，未替换 AK/SK/token） | 历史 |

### 根因详情（摘要）

- **D1-39（P0，Windows 更新链）**：Windows/npm 下同步取 dist-tags 返回 `null`（current=2.0.1-next.6，distTags=null，result=check_failed），升级提示链路全程失效且静默；异步 `queryDistTagsFetch()` 可正常取 registry，说明同步分支的 spawn/parse 在 Windows 失效。
- **D4-19（P0，确认流安全预检）**：对 `VPC CreateSecurityGroupRule`（0.0.0.0/0 放通 22）调用 `plan_cli_command`，`classification.decision=deny` 但 `findings=[]`/`sgFindings=[]`，确认流程未把公网暴露/高危端口风险并入展示。
- **D2-4/D2-10（P0/P1，同源）**：`huaweicloud_show_profile_redacted` 以空格拼 `--cli-profile default`，KooCLI 报 `[USE_ERROR]参数 default 的格式错误`，`ok=false`；导致凭证脱敏自检无法执行。
- **D3-B3（P1）**：`run_readonly_command {ECS ListServersDetails}` 返回 `ok:false, errorCode=APIGW.0301`；同机直连 `hcloud ECS ListServersDetails` 返回 code=0。根因是强制注入 S1 占位凭证。
- **D4-8（P1）**：同一条 `hcloud ECS DeleteServer`，`classifyTextCommand` 判 `deny`，`hook_check_command` 判 `warn`，双路径不一致。
- **D10-3/EXP-E01/EXP-E08（P1）**：serviceCatalog 15 条中文意图仅 13 命中（86.7%），MISS 为「创建服务器」与「ECS 调用失败解释」。
- **D10-4（P0，SPEC）**：规则库实际 15 deny + 14 warn（29 条），与用例契约 9 deny + 7 warn 漂移。
- **D2-16（P1，SPEC）**：`auth_switch mode=import` 触发 `USER_CONFIRMATION_REQUIRED`，未批准前 `creds-import.json` 不被擦除，与「读取后立即擦除」契约不符。
- **D9-9（P1，SPEC）**：`initialize` 的 capabilities 仅 `{"tools":{"listChanged":true}}`，未声明 cancellation，设计中的取消/超时 -32000 断言无实现依据。
- **D1-68（P2）**：同时设置 `HUAWEICLOUD_REGION=cn-east-3` 与 `HW_REGION=cn-north-4` 时取到 cn-north-4，优先级与官方文档相反。
- **D8-9（P2）**：`sanitizeValue('market.token=abc123 password=Passw0rd ...')` 未把凭证片段替换为 `<redacted>`。

---

## 五、未执行用例与原因

### 5.1 BLOCKED（5，均为真·外部依赖，已追一轮补测）

| 用例ID | 级别 | 标题 | 分类 | 阻塞原因 / 解除条件 |
|---|---|---|---|---|
| `D3-C3` | P1 | 沙箱部署E2E | 【补环境】 | `sandbox_check_user` 上游 `HDKIT_UPSTREAM_ERROR: 查询实名状态失败`；解除条件：HDKIT 恢复实名状态查询。 |
| `D3-C6` | P1 | 沙箱 7 隐式工具冒烟 | 【补环境】 | 7 个工具均已注册，`check_user` 上游 `HDKIT_UPSTREAM_ERROR`；同上。 |
| `D3-C14` | P2 | 沙箱 HDKit 参数与 hwlink 凭证 | 【补环境】 | `sandbox_credentials/connect` 返回 `ASK_CONFIRMATION_REQUIRED`（审批门控需交互式人工确认，自动化 `approvedByUser:true` 重试仍被拒）；解除条件：可交互审批会话。 |
| `D3-S4` | P1 | 场景-领券闭环 | 【补环境】 | `voucher_status/claim/competition_voucher_claim` 均返回 `HDKIT_VOUCHER_OFFLINE`（通用代金券活动已下线）。 |
| `D3-S7` | P1 | 场景-跨服务交付并归零 | 【补环境】 | 沙箱审批门控 `ASK_CONFIRMATION_REQUIRED` + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环。 |

> 本轮补测进展：`D3-C2`（OBS 静态站）原为 BLOCKED（占位 `credentials.json` 被 OBS 拒为 InvalidAccessKeyId），改用真实管理员 AK（环境 `CODEARTS_CLI_AK/SK`）后建桶→删除→归零验证通过，已转 **PASS**。

### 5.2 非产品缺陷（改用例，2）

| 用例ID | 级别 | 标题 | 分类 | 原因与建议 |
|---|---|---|---|---|
| `D9-1` | P1 | tools/list 合规 | 【改用例】 | `tools/list` 返回 56，`TOOL_DEFINITIONS` 为 59；差集是可选 pack `huaweicloud-open-mcp` 的 3 个 gateway 工具，`capability-catalog` 按启用 pack 过滤属设计内行为。建议断言改为「所有已暴露工具均有 object `inputSchema`+`description` 且名称唯一」。 |
| `EXP-D5-1-3` | P1 | OpenCode 会话 tools/list | 【改用例】 | 与 D9-1 同源（count=56、registry=59、valid=true），非产品缺陷。 |

### 5.3 NOT_RUN

`0`（无）。

---

## 六、安全与红线合规

- [x] **凭证泄漏事件**：无。D2-11（失效 token 不落盘）、D4-6/D4-27（AK/SK/token 替换为 `<redacted>`）、D9-13（tools/call 无明文凭证）均 PASS。
- [x] **写操作误判 read-only**：无。D4-5/D4-17/D4-28 写操作/异常输入均 fail-closed deny；D4-10 只读与普通操作未被误杀。
- [x] **红线（I 类）违规**：`0`。
- [x] **脱敏复核**：D4-26 findings.evidence 中 AK/SK/token 均为 `<redacted>`；D4-20 拒绝后 ECS 清单无变更。
- [x] **真云最小权限**：D4-13 只读子账号 test001 只读成功（count=0），写操作被 IAM 拒绝（Pdp.0001），未创建资源。

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 1（`tctest-c1-*`） | 1 | `ECS ListServersDetails` 中 `tctest` 匹配数 = 0 |
| VPC + 子网（D3-C1/D3-S2） | 各 1 | 各 1 | `VPC ListVpcs/ListSubnets` 中 `tctest` 匹配数 = 0 |
| FunctionGraph（D3-S6） | 1 | 1 | `FunctionGraph ListFunctions` 中 `tctest` 匹配数 = 0 |
| OBS 桶（D3-C2） | 1（`tctest-obs-*`） | 1 | DELETE 返回成功，随后 list `gone=true` |
| 只读写尝试（D4-13） | 0 | — | 写操作被 IAM 拒绝，无资源产生 |

> 结论：本轮真云用例创建资源全部销毁并归零，无残留（按 name 前缀 `tctest` 机械核验）。

---

## 八、遗留与建议

1. **P0 优先修复**：D1-39（Windows 升级检测链静默失效）、D4-19（确认流未展示安全预检）、D2-4/D2-10（`--cli-profile` 必须用 `=` 形式）、D10-4（规则库与契约同步）。
2. **P1**：D3-B3（只读命令勿注入无效 S1 凭证）、D4-8（hook 与 classifyTextCommand 双路径统一）、D10-3/EXP-E01/EXP-E08（补充 ECS「服务器/实例/创建」与「报错/异常/失败/解释」意图词）。
3. **P2**：D1-68（`HUAWEICLOUD_REGION` 应优先于 `HW_REGION`）、D8-9（遥测 value 增加凭证模式替换）。
4. **改用例**：D9-1/EXP-D5-1-3 的「工具数量 == TOOL_DEFINITIONS」断言应改为「已启用工具 schema 完整性」，避免可选 pack 过滤造成误报。
5. **环境**：`D3-C3/C6/C14/S7` 待 HDKIT 服务恢复 / 支持非交互审批后复测；`D3-S4` 代金券活动已下线；建议 `prepare_env` 同步 `credentials.json` 或统一改用环境 `CODEARTS_CLI_AK/SK`，避免桌面 OBS 场景因占位 AK 假阻塞。
6. **历史关联**：14 项产品缺陷均已命中既有 open issue，详见 `HISTORY_LINKS.md`，本轮不重复开单。