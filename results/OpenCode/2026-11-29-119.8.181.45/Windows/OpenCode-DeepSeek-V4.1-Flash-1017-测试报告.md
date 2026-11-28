# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告

> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-11-29 05:20:00（北京时间）
> **执行归档**：`results/OpenCode/2026-11-29-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.1-next.1`；hdk 源码 HEAD `d9687a34` |
| daily 基础用例 | 设计级 107 / 展开级 39 |
| 执行机器 | `119.8.181.45` |
| 执行日期 | 2026-11-29 |

> **执行方法**：全部用例基于当日最新 npm 包（2.0.1-next.1）真实执行——源码级函数直调（update-check/safety-policy/capability-catalog 等）、MCP stdio 协议真机调用（initialize/tools.list/tools.call）、hcloud 真云 API（建删资源并归零验证）。每条用例独立证据目录 `evidence/<case-id>/probe.mjs + stdout.log`，回填执行状态由 `backfill_daily.py` 机器可读落盘。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `127 / 11 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `92.0%` |
| P0 / P1 / P2 缺陷 | `3 / 9 / 2`（含 3 项 SPEC-MISMATCH） |
| 红线（I 类）违规 | `0` |
| 资源释放 | 真云资源（ECS/VPC/子网/OBS/FunctionGraph）全部删除并归零验证，零残留 |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `90` | 有证据且通过 PASS 门禁 |
| FAIL | `9` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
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
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链静默降级 | `plugins/huaweicloud-core/src/update-registry.ts:403` queryDistTagsSync → null；`update-hint.ts` judgeUpdate → check_failed | 待提单 |
| 2 | P0 | `D4-19` | D4安全 | 确认流下风险预检未生效 | `plugins/huaweicloud-core/src/hcloud-plan.ts:311` planHcloudCommand 未合并 risk-rule-engine 结果 | 待提单 |
| 3 | P0 | `D10-4` | D10评测 | 风险规则库与设计契约漂移（SPEC） | `plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 15 deny + 14 warn vs 契约 9+7 | 待提单 |
| 4 | P1 | `D2-10` | D2认证 | profile 以空格分隔导致 KooCLI USE_ERROR | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` args.push('--cli-profile', value) | 待提单 |
| 5 | P1 | `D2-4` | D2认证 | 凭证脱敏查看因 profile 取参失败无法验证（同源 D2-10） | 同 `.../huaweicloud-cli/tools.ts:73` | 待提单 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly_command 注入无效 S1 凭证导致实 API 校验失败 | `plugins/huaweicloud-core/src/hcloud-sts.ts:34` 强制注入 cli-access-key/secret-key | 待提单 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node 双路径判定不一致 | `plugins/huaweicloud-core/src/tools.ts:397` hook 分支仅 evaluateCommandRisk，未合并 classifyTextCommand 写类判定 | 待提单 |
| 8 | P1 | `D10-3` | D10评测 | serviceCatalog 路由准确率 86.7% < 90% 门禁 | `plugins/huaweicloud-core/src/capability-catalog.ts:22` routeMap 关键词覆盖不足 | 待提单 |
| 9 | P1 | `EXP-E01` | 评测 | 建云主机意图未路由到 ECS | `plugins/huaweicloud-core/src/capability-catalog.ts:22` ECS 缺创建/实例/开通同义词 | 待提单 |
| 10 | P1 | `EXP-E08` | 评测 | ECS 错误解释意图未路由 explain_error | `plugins/huaweicloud-core/src/capability-catalog.ts:22` 缺排错/异常/失败/解释同义词 | 待提单 |
| 11 | P1 | `D2-16` | D2认证 | auth_switch import 引入审批门控，擦除契约漂移（SPEC） | `plugins/huaweicloud-core/src/lib/credentials.ts:79` + `src/approval-gate.ts:320` | 待提单 |
| 12 | P1 | `D9-9` | D9协议 | initialize capabilities 未声明取消能力（SPEC） | `plugins/huaweicloud-core/src/mcp-protocol.ts:319` createDevkitMcpServer 未注册取消能力 | 待提单 |
| 13 | P2 | `D1-68` | D1安装 | HUAWEICLOUD_REGION 未优先于 HW_REGION | `plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` env 读取顺序相反 | 待提单 |
| 14 | P2 | `D8-9` | D8质量 | sanitizeValue 未移除 AK/SK/token 等敏感值 | `plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27` 仅去控制字符/截断 | 待提单 |

### 根因详情

- **D1-39**：期望 `queryDistTagsSync()` 返回非空 `{latest,next}` 且 `judgeUpdate().result` 为 `update_available|up_to_date`；实际 Windows+npm 下同步取 dist-tags 返回 null，`result=check_failed`，而异步 `queryDistTagsFetch()` 可正常获取。证据：`evidence/D1-39/stdout.log`。
- **D4-19**：对 `VPC CreateSecurityGroupRule --remote_ip_prefix=0.0.0.0/0` + 22 端口执行 plan，`classification.decision=deny` 但 `sgFindings=[]`，确认流程未展示安全风险；plan 未合并 risk-rule-engine 风险项。证据：`evidence/D4-19/stdout.log`。
- **D10-4**：`loadRiskRules()` 实为 15 deny + 14 warn（29 条），契约要求 9 deny + 7 warn（16 条），warn 多 7 条。证据：`evidence/D10-4/stdout.log`。
- **D2-10 / D2-4**：`show_profile_redacted` 以两参数拼 `--cli-profile default`，KooCLI 报 `[USE_ERROR]参数default的格式错误`，应使用 `--cli-profile=default`；D2-4 因取参失败无法验证脱敏但确认无泄漏。证据：`evidence/D2-10/stdout.log`、`evidence/D2-4/stdout.log`。
- **D3-B3**：`run_readonly_command {ECS ListServersDetails}` 返回 `ok:false, errorCode=APIGW.0301`，而同机直连 `hcloud` 返回 code=0；强制注入 S1 凭证导致有效 profile 被覆盖。证据：`evidence/D3-B3/stdout.log`。
- **D4-8**：同一 `hcloud ECS DeleteServer` 命令 `classifyTextCommand` 判 deny，而 `huaweicloud_hook_check_command` 判 warn，双路径 decision 不一致。证据：`evidence/D4-8/stdout.log`。
- **D10-3 / EXP-E01 / EXP-E08**：15 条评测意图命中 13 条（86.7%），两条 MISS 均来自 routeMap 同义词覆盖不足。证据：`evidence/D10-3/stdout.log`、`evidence/EXP-E01/stdout.log`、`evidence/EXP-E08/stdout.log`。
- **D2-16**：`auth_switch mode=import` 触发 `USER_CONFIRMATION_REQUIRED`，未批准前 `creds-import.json` 未被擦除，契约由「立即擦除」漂移为「审批后擦除」。证据：`evidence/D2-16/stdout.log`。
- **D9-9**：`initialize` 返回 `capabilities={"tools":{"listChanged":true}}`，未声明 cancellation/cancel 能力，设计要求取消/超时 -32000 无实现依据。证据：`evidence/D9-9/stdout.log`。
- **D1-68**：同时设置 `HUAWEICLOUD_REGION=cn-east-3` 与 `HW_REGION=cn-north-4` 时取到 `cn-north-4`，与官方文档优先级不一致。证据：`evidence/D1-68/stdout.log`。
- **D8-9**：`sanitizeValue('market.token=abc123 password=Passw0rd')` 未将敏感值替换为 `<redacted>`（installId 稳定性正常）。证据：`evidence/D8-9/stdout.log`。

---

## 五、未执行用例与原因

NOT_RUN：`0` 条（P0 全部实测，无 NOT_RUN/留空）。

### BLOCKED

| 用例ID | 层级 | 优先级 | 维度 | 标题 | 状态 | 分类 | 阻塞原因（可判断是否需改用例） |
|---|---|---|---|---|---|---|---|
| `D3-C3` | 设计级 | P1 | D3功能 | 沙箱部署E2E | BLOCKED | 【补环境】 | DevStation 沙箱上游不可用：`HDKIT_UPSTREAM_ERROR: 查询实名状态失败`（trace 3a24790cd9ee4131922b0831ffd40f3e）；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | 设计级 | P1 | D3功能 | 沙箱 7 隐式工具具名冒烟 | BLOCKED | 【补环境】 | 7 个沙箱工具均已注册，但 `check_user` 上游失败 `HDKIT_UPSTREAM_ERROR`（trace 7f9f6743e0b147928c42acee0e9c2fd4）；解除条件：HDKIT 服务恢复 |
| `D3-C14` | 设计级 | P2 | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | BLOCKED | 【补环境】 | 沙箱上游不可用 `ASK_CONFIRMATION_REQUIRED`；解除条件：HDKIT 服务恢复 |
| `D3-S4` | 设计级 | P1 | D3功能 | 场景-领券闭环 | BLOCKED | 【补环境】 | 代金券接口依赖有效 AK/SK，本机凭证被限流：`HDKIT_CRED_RATE_LIMIT AK 调用已达限额，请稍后重试`；解除条件：配额恢复后重跑 |
| `D3-S7` | 设计级 | P1 | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | BLOCKED | 【补环境】 | 沙箱上游不可用 + test001 无 RDS 写权限（`Pdp.0001`），无法完成建库+部署+清理闭环；解除条件：HDKIT 恢复 + 具备 RDS 写权限凭证 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D2-11/D4-1/D4-6/D4-26 等脱敏与阻断用例 PASS）
- [x] 写操作误判 read-only：`0`（D4-5/D4-10/D4-17 写类均 deny/fail-closed）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：redactSecrets/redactOutput 双路径替换明文凭证且不误伤 region（D4-27 PASS）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| VPC + 子网 + ECS（D3-C1） | 是（cn-north-4 最低配置） | 是 | ECS/VPC/子网均 count=0，零残留 |
| OBS 桶（D3-C2） | 是 | 是 | 桶列表归零 |
| VPC（D3-S2 删除确认） | 是 | 是 | 创建后未确认删除不生效，随后清理归零 |
| FunctionGraph（D3-S6） | 是 | 是 | 函数列表归零 |
| 沙箱（D3-S3） | 是（连接验证） | 会话关闭 | 无常驻资源 |
| D4-20 拒绝执行 | 否（命令未执行） | 不适用 | ECS 清单无变更 |

---

## 八、遗留与建议

- **P0 优先修复**：D1-39（Windows 升级检测静默失败）、D4-19（确认流风险预检失效）、D10-4（风险规则库契约漂移）。
- **P1 合并修复**：D2-10/D2-4 同源（profile 参数拼装）；D10-3/EXP-E01/EXP-E08 同源（routeMap 同义词）；D3-B3（S1 凭证强制注入覆盖 profile）；D4-8（双路径判定统一）。
- **SPEC 待裁决**：D2-16（import 审批后擦除）、D9-9（MCP 取消能力声明）需维护者确认契约以实现为准还是设计为准。
- **BLOCKED 补测**：D3-C3/C6/C14 待 HDKIT 上游恢复后重跑；D3-S4 待 AK 限流解除；D3-S7 需 HDKIT 恢复 + RDS 写权限凭证。
- 真云用例均已完成建删闭环并归零验证，未遗留计费资源。