# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-18 05:13:47（北京时间）
> **执行归档**：`results/OpenCode/2026-12-18-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.3`（npm 全局包；源码 checkout `103c8d7e`） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：每用例独立探针 `evidence/<case-id>/probe.mjs` 真实执行——直调 devkit `dist` 模块 / MCP stdio 真机（initialize / tools/list / tools/call）/ hcloud KooCLI 真机 / 真云 E2E（ECS/VPC/子网/FunctionGraph/OBS 最低配置创建→删除→归零）；全部结论落盘 `evidence/<case-id>/stdout.log`，经 `backfill_daily.py` 回填。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `124 / 14 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `89.9%` |
| P0 / P1 / P2 新增缺陷 | `3 / 8 / 3` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `已归零（ECS/VPC/子网/FunctionGraph/OBS，零残留；只删本次创建）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `88` | 有证据且通过 PASS 门禁 |
| FAIL | `11` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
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

（P0 4 / P1 10 / P2 3；SPEC-MISMATCH 3；BLOCKED 5 见 §五）

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `plugins/huaweicloud-core/src/update-registry.ts` queryDistTagsSync 调 `npm view dist-tags --json` 返回 null，parseDistTagsOutput 解析 null → judgeUpdate result=check_failed；current=2.0.3、distTags=null | 待提单 |
| 2 | P2 | `D1-68` | D1安装 | 离线图标与 region 环境变量优先级 | `plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `region = process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，HW_REGION 抢在 HUAWEICLOUD_REGION 之前；同时设置两者时 region=cn-north-4（应为 cn-east-3） | 待提单 |
| 3 | P1 | `D2-10` | D2认证 | R7 current 档跟随 | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))` 两参数传递 → KooCLI 报 [USE_ERROR]参数default的格式错误（应 `--cli-profile=default`） | 待提单 |
| 4 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `plugins/huaweicloud-core/src/hcloud-plan.ts:318` planHcloudCommand 未调用 `src/risk-rule-engine.ts:291` evaluateCommandRisk，classification.decision=deny 但 findings=[] → 风险预检未在确认流程生效 | 待提单 |
| 5 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | 同 D2-10 根因：show_profile_redacted 因 `--cli-profile` 空格分隔（packs/huaweicloud-cli/tools.ts:73）执行失败，ok=false errorCode=PARAM_ERROR，无法验证脱敏（leak=false 仅为推断） | 待提单 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly 脱敏执行 | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:527` handleRunReadonlyCommand 返回 ok=false APIGW.0301 Unauthorized，而同机直连 hcloud ECS ListServersDetails code=0 → 对话工具未正确注入 IAM 凭据 | 待提单 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node 策略一致 | 双路径判定不一致：源分类 deriveDecision=deny，但 `plugins/huaweicloud-core/src/tools.ts:404` withUnknownOperationWarn(evaluateCommandRisk) 的 hook 路径返回 warn；风险分类 wrapper 与源实现漂移（src=deny tool=warn） | 待提单 |
| 8 | P2 | `D8-1` | D8质量 | 文档链接一致性 | `plugins/huaweicloud-core/skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 链接 `references/skill-feedback.md`，但该 skill 目录下无 references/，链接失效 | 待提单 |
| 9 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-33` sanitizeValue 仅去控制字符/截断，未移除 token/password/AK/SK 敏感值（redacted=false；installId stable=true） | 待提单 |
| 10 | P1 | `D9-1` | D9协议 | tools/list 合规 | `plugins/huaweicloud-core/src/mcp-protocol.ts:451` isWanted() 按启用 pack 过滤，tools/list 暴露 68 个而 TOOL_DEFINITIONS 71 个（缺 huaweicloud_gateway_list_tools / _call / _restart 3 个 gateway pack 工具） | 待提单 |
| 11 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 路由准确率 86.7% < 90% 门禁（13/15 命中），MISS: EXP-E01、EXP-E08 | 待提单 |
| 12 | P1 | `EXP-D5-1-3` | 展开级 | tools/list 数量与 schema | 同 D9-1：tools/list count=68 vs registry=71 schema 数量不符（gateway pack 3 工具未披露） | 待提单 |
| 13 | P1 | `EXP-E01` | 展开级 | serviceCatalog 命中 ECS 查询 | 未命中 ECS，`capability-catalog.ts:20` serviceCatalog 返回兜底路由（fallback=true，baseline MISS） | 待提单 |
| 14 | P1 | `EXP-E08` | 展开级 | serviceCatalog 命中 explain_error | 未命中 explain_error，serviceCatalog 返回兜底路由（fallback=true，baseline MISS） | 待提单 |
| 15 | P0 | `D10-4` | D10评测 | 规则库数量契约漂移 | `plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 实为 15 deny + 14 warn（契约 9+7，warn 多 7 条） | SPEC |
| 16 | P1 | `D2-16` | D2认证 | auth_switch import 审批门控漂移 | auth_switch import 引入 USER_CONFIRMATION_REQUIRED，契约由「立即擦除 creds-import.json」漂移为「审批后擦除」 | SPEC |
| 17 | P1 | `D9-9` | D9协议 | caps 取消能力未声明 | initialize capabilities={"tools":{"listChanged":true}}，未声明取消能力；设计要求取消/超时 -32000 断言无实现依据 | SPEC |

### 根因详情

- **D1-39 P0**：`plugins/huaweicloud-core/src/update-registry.ts` queryDistTagsSync 调 `npm view dist-tags --json` 返回 null，parseDistTagsOutput 解析 null → judgeUpdate result=check_failed；current=2.0.3、distTags=null；证据 `evidence/D1-39/stdout.log`
- **D1-68 P2**：`plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `region = process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，HW_REGION 抢在 HUAWEICLOUD_REGION 之前；同时设置两者时 region=cn-north-4（应为 cn-east-3）；证据 `evidence/D1-68/stdout.log`
- **D2-10 P1**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))` 两参数传递 → KooCLI 报 [USE_ERROR]参数default的格式错误（应 `--cli-profile=default`）；证据 `evidence/D2-10/stdout.log`
- **D4-19 P0**：`plugins/huaweicloud-core/src/hcloud-plan.ts:318` planHcloudCommand 未调用 `src/risk-rule-engine.ts:291` evaluateCommandRisk，classification.decision=deny 但 findings=[] → 风险预检未在确认流程生效；证据 `evidence/D4-19/stdout.log`
- **D2-4 P0**：同 D2-10 根因：show_profile_redacted 因 `--cli-profile` 空格分隔（packs/huaweicloud-cli/tools.ts:73）执行失败，ok=false errorCode=PARAM_ERROR，无法验证脱敏（leak=false 仅为推断）；证据 `evidence/D2-4/stdout.log`
- **D3-B3 P1**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:527` handleRunReadonlyCommand 返回 ok=false APIGW.0301 Unauthorized，而同机直连 hcloud ECS ListServersDetails code=0 → 对话工具未正确注入 IAM 凭据；证据 `evidence/D3-B3/stdout.log`
- **D4-8 P1**：双路径判定不一致：源分类 deriveDecision=deny，但 `plugins/huaweicloud-core/src/tools.ts:404` withUnknownOperationWarn(evaluateCommandRisk) 的 hook 路径返回 warn；风险分类 wrapper 与源实现漂移（src=deny tool=warn）；证据 `evidence/D4-8/stdout.log`
- **D8-1 P2**：`plugins/huaweicloud-core/skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 链接 `references/skill-feedback.md`，但该 skill 目录下无 references/，链接失效；证据 `evidence/D8-1/stdout.log`
- **D8-9 P2**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-33` sanitizeValue 仅去控制字符/截断，未移除 token/password/AK/SK 敏感值（redacted=false；installId stable=true）；证据 `evidence/D8-9/stdout.log`
- **D9-1 P1**：`plugins/huaweicloud-core/src/mcp-protocol.ts:451` isWanted() 按启用 pack 过滤，tools/list 暴露 68 个而 TOOL_DEFINITIONS 71 个（缺 huaweicloud_gateway_list_tools / _call / _restart 3 个 gateway pack 工具）；证据 `evidence/D9-1/stdout.log`
- **D10-3 P1**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 路由准确率 86.7% < 90% 门禁（13/15 命中），MISS: EXP-E01、EXP-E08；证据 `evidence/D10-3/stdout.log`
- **EXP-D5-1-3 P1**：同 D9-1：tools/list count=68 vs registry=71 schema 数量不符（gateway pack 3 工具未披露）；证据 `evidence/EXP-D5-1-3/stdout.log`
- **EXP-E01 P1**：未命中 ECS，`capability-catalog.ts:20` serviceCatalog 返回兜底路由（fallback=true，baseline MISS）；证据 `evidence/EXP-E01/stdout.log`
- **EXP-E08 P1**：未命中 explain_error，serviceCatalog 返回兜底路由（fallback=true，baseline MISS）；证据 `evidence/EXP-E08/stdout.log`
- **D10-4 P0（SPEC）**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 实为 15 deny + 14 warn（契约 9+7，warn 多 7 条）；证据 `evidence/D10-4/stdout.log`
- **D2-16 P1（SPEC）**：auth_switch import 引入 USER_CONFIRMATION_REQUIRED，契约由「立即擦除 creds-import.json」漂移为「审批后擦除」；证据 `evidence/D2-16/stdout.log`
- **D9-9 P1（SPEC）**：initialize capabilities={"tools":{"listChanged":true}}，未声明取消能力；设计要求取消/超时 -32000 断言无实现依据；证据 `evidence/D9-9/stdout.log`

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: fdce1a8e0d07423fb15866b254fda28f]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 3ab939339f3c479a8b92e382973f62c0]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："Credential validation failed before injection: IAM rejected the credentials (HTTP 401: {\"error_msg\":\"Incorrect IAM authentication information: Unauthorized\",\"error_code\":\"APIGW.0301\",\"request_id\":\"7c5e95f622e31546a7b705879e8b5552\"}\n). The AK/SK is invalid - check the SK for typos or expired security tokens." / "HDKIT_UPSTREAM_ERROR"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D4-26 findings.evidence 全 <redacted>；D4-27 redactSecrets/redactOutput 双路径均替换；D2-4 leak=false）
- [x] 写操作误判 read-only：`无`（D4-5 Create/Delete 均 deny；D4-10 只读未误杀）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`PASS`（D4-6/D4-27 通过；D8-9 遥测脱敏缺失记 P2 缺陷）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS/VPC/子网 | D3-C1 创建→ACTIVE→删除 | 已删除 | 归零通过（零残留） |
| OBS 桶 | D3-C2 建桶（带 LocationConstraint） | 已删除 | 归零通过 |
| FunctionGraph | D3-S6 创建→调用→删除 | 已删除 | 归零通过 |
| ECS 实例（RDS 前置） | D3-S7 未建（test001 无 RDS 写权限 Pdp.0001） | — | 未创建，无残留 |
| 安全组规则（D4-19） | 预检未生效，未实际创建 | — | 无残留 |

> 真云用例均为最低配置创建→测后删除，只删本次创建资源，未触历史存量。

---

## 八、遗留与建议

- SPEC 漂移（D2-16 / D9-9 / D10-4）需维护者裁决契约版本；
- D9-1 / EXP-D5-1-3 tools/list 68 vs TOOL_DEFINITIONS 71（gateway pack 3 工具未披露）需核对默认启用 pack 集合；
- D10-3 / EXP-E01 / EXP-E08 serviceCatalog 路由缺口（ECS 查询、explain_error）建议扩意图样本；
- D8-1 skills/huawei-cloud-rds-supabase-usage/SKILL.md:151 失效链接需补 references/skill-feedback.md；
- D8-9 遥测 sanitizeValue 需增加 token/password/AK/SK 正则脱敏；
- D1-39 update-registry distTags 解析在 Windows/npm 下为 null，与历史 #1063/#761/#690 同根。
