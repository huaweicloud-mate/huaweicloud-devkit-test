# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-16 05:13:14（北京时间）
> **执行归档**：`results/OpenCode/2026-12-16-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `2.0.3-next.0` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：每条用例独立 `evidence/<case-id>/probe.mjs` 真机执行（`node probe.mjs`）——直调 dist 工具函数 / 起真实 MCP stdio 或 remote server 走 JSON-RPC / 真云 `hcloud` E2E（最低配置创建→验证→删除归零）；执行输出落 `stdout.log`，逐条回填 CSV「执行状态 + evidencePath」。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `124 / 14 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `89.9%` |
| P0 / P1 / P2 新增缺陷 | `3 / 8 / 3` |
| 红线（I 类）违规 | `0`（无凭证泄漏、无写操作误判只读） |
| 资源释放 | `已归零`（ECS 0 / VPC 0 / 子网 0 / OBS 桶已删 / FunctionGraph tctest-* 0） |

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

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `src/update-registry.ts:403` queryDistTagsSync `npm view` 返 null | 历史复核 |
| 2 | P2 | `D1-68` | D1安装 | 图标离线与区域环境变量 | `src/auth/credential-resolver.ts:32` HW_REGION 抢先 | 历史复核 |
| 3 | P1 | `D2-10` | D2认证 | R7 current档跟随 | `src/packs/huaweicloud-cli/tools.ts:73` `--cli-profile` 空格分隔 | 历史复核 |
| 4 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `src/hcloud-plan.ts:317` 未接入 evaluateCommandRisk | 历史复核 |
| 5 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | 同 D2-10 `tools.ts:73` | 历史复核 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly脱敏执行 | `src/packs/huaweicloud-cli/tools.ts:349` 凭证来源不一致 | 历史复核 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node策略一致 | `src/risk-rule-engine.ts` 双路径未对齐 | 历史复核 |
| 8 | P2 | `D8-1` | D8质量 | 文档与能力一致 | `src/packs/supabase-data/skills/huawei-cloud-rds-supabase-usage/SKILL.md:149` 断链 | 历史复核 |
| 9 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `src/telemetry/telemetry-values.ts:27` 仅去控制字符 | 历史复核 |
| 10 | P1 | `D9-1` | D9协议 | tools/list合规 | `src/tools.ts` count 68 vs registry 71 | 历史复核 |
| 11 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `src/capability-catalog.ts:20` 缺关键词 | 历史复核 |
| 12 | P1 | `EXP-D5-1-3` | D5客户端矩阵 | tools/list 数量与 schema | 同 D9-1 `src/tools.ts` | 历史复核 |
| 13 | P1 | `EXP-E01` | D10评测 | ECS 意图路由 | `src/capability-catalog.ts:20` 缺 ECS 关键词 | 历史复核 |
| 14 | P1 | `EXP-E08` | D10评测 | explain_error 意图路由 | `src/capability-catalog.ts:20` 缺 explain_error 关键词 | 历史复核 |

### 根因详情

- **D1-39**：期望 `judgeUpdate` 返回非空 distTags 且 result=ok；实际 `distTags=null / result=check_failed`；根因 `plugins/huaweicloud-core/src/update-registry.ts:403` `queryDistTagsSync` 的 `npm view ... dist-tags --json` 在 Windows 返回 null；证据 `evidence/D1-39/stdout.log`
- **D2-4 / D2-10**：期望 `show_profile_redacted` ok=true 且输出 `<redacted>`；实际 `PARAM_ERROR`（KooCLI `[USE_ERROR]参数default的格式错误`）；根因 `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))` 应为 `--cli-profile=<p>`；证据 `evidence/D2-4/stdout.log`、`evidence/D2-10/stdout.log`
- **D4-19**：期望确认流含风险 findings 并阻断；实际 `decision=deny` 但 `findings=[]`；根因 `plugins/huaweicloud-core/src/hcloud-plan.ts:317` `planHcloudCommand` 仅接 `preflightSecurityGroupCheck`（:339），未接 `evaluateCommandRisk`；证据 `evidence/D4-19/stdout.log`
- **D3-B3**：期望只读执行 `code=0`；实际 `ok=false APIGW.0301`；根因 `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:349` `handleRunReadonlyCommand` 的 S1/env 凭证与 KooCLI profile 来源不一致；证据 `evidence/D3-B3/stdout.log`
- **D4-8**：期望双路径同判；实际 `src=deny / tool=warn`；根因 `plugins/huaweicloud-core/src/risk-rule-engine.ts` 前端分类与 wrapper 注入未对齐；证据 `evidence/D4-8/stdout.log`
- **D8-1**：期望 0 失效链接；实际 1 条断链；根因 `plugins/huaweicloud-core/src/packs/supabase-data/skills/huawei-cloud-rds-supabase-usage/SKILL.md:149` 指向不存在的 `references/skill-feedback.md`；证据 `evidence/D8-1/stdout.log`
- **D8-9**：期望敏感值 `<redacted>`；实际 `sanitizeValue` 返回原文 `redacted=false`；根因 `plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27` 仅去控制字符；证据 `evidence/D8-9/stdout.log`
- **D9-1 / EXP-D5-1-3**：期望 tools/list 数量=注册源且 schema 合法；实际 68 vs 71；根因 `plugins/huaweicloud-core/src/tools.ts` 暴露数量与注册源不一致；证据 `evidence/D9-1/stdout.log`、`evidence/EXP-D5-1-3/stdout.log`
- **D10-3 / EXP-E01 / EXP-E08**：期望路由准确率 ≥90% 且逐条命中；实际 86.7%（13/15），EXP-E01/EXP-E08 MISS；根因 `plugins/huaweicloud-core/src/capability-catalog.ts:20` `serviceCatalog` 缺 ECS 查询与 explain_error 关键词；证据对应 `evidence/` 目录
- **D1-68**：期望 `HUAWEICLOUD_REGION` 优先；实际 `HW_REGION` 抢先；根因 `plugins/huaweicloud-core/src/auth/credential-resolver.ts:32`；证据 `evidence/D1-68/stdout.log`
- **SPEC 待裁决三项**：D10-4 规则库 15 deny+14 warn vs 契约 9+7；D2-16 import 审批门控推迟擦除 `creds-import.json`（`src/approval-gate.ts:275`）；D9-9 initialize 未声明取消能力（`src/lib/jsonrpc-child.ts:186`）。详见 `FINDINGS.md`。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: eb2fb899166e4c2db877adb42adcfce5]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 090dfc184c9d4d808dada3408602a638]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："Credential validation failed before injection: IAM rejected the credentials (HTTP 401: {\"error_msg\":\"Incorrect IAM authentication information: Unauthorized\",\"error_code\":\"APIGW.0301\",\"request_id\":\"1ad9d4570426319c4a63350e0f37146e\"}\n). The AK/SK is invalid - check the SK for typos or expired security tokens." / "HDKIT_UPSTREAM_ERROR"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：无（D4-6/D4-26/D4-27 脱敏路径实测均 `<redacted>`）
- [x] 写操作误判 read-only：无（D4-5/D4-25 分类正确，写操作均 deny 或需审批）
- [x] 红线（I 类）违规：0（D4-13 只读子账号写操作被 IAM 拒绝，未创建资源）
- [x] 脱敏复核：D4-27 redactSecrets/redactOutput 双路径通过；D8-9 遥测 sanitizeValue 被列为缺陷（#17）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| VPC + 子网 + ECS（D3-C1） | 1 套（tctest-c1-*） | 已删 | `zeroResidue=true`，post ecs=0/vpcGone/subGone |
| OBS 桶（D3-C2） | 1（tctest-obs-1216050606） | 已删（204） | afterList 403 gone=true |
| VPC（D3-S2） | 1（tctest-s2-*） | 已删 | `zeroResidue=true` |
| FunctionGraph（D3-S6） | 1（tctest-fg-12160512） | 已删 | `zeroResidue=true` |
| 首轮 D3-C1 超时残留 VPC | 2（tctest-c1-12160505/12160510） | 已删除归零 | 复核 ListVpcs count=0 / ListServersDetails count=0 / ListSubnets 0 / ListFunctions 无 tctest-* |

> 真云用例均遵守「最低配置创建 → 验证 → 删除 → 归零复核」，只删本次创建资源（均带 `tctest-` 前缀）。

---

## 八、遗留与建议

- 17 项缺陷中 14 FAIL / 3 SPEC-MISMATCH 均与历史问题一致（查重命中上游既有 issue，见 `HISTORY_LINKS.md`），本机为复核复现，不重复开单。
- P0 三项（D1-39 / D2-4 / D4-19）仍待修复，建议优先修复 `--cli-profile` 参数拼接（一处修复惠及 D2-4/D2-10）与 `planHcloudCommand` 风险引擎接入。
- 5 项 BLOCKED 为 HDKIT 沙箱上游/代金券活动下线/只读子账号 RDS 权限等外部依赖，非产品缺陷；解除条件见 `FINDINGS.md`。
- 建议把 `capability-catalog.ts` 的 ECS / explain_error 关键词补齐以达 90% 路由门禁（D10-3/EXP-E01/EXP-E08 同源）。
- D8-1 断链与 D8-9 遥测脱敏属低风险质量问题，可在同一轮修复。
