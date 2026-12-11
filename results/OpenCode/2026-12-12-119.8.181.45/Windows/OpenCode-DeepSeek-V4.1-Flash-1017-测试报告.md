# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-12 05:12:45（北京时间）
> **执行归档**：`results/OpenCode/2026-12-12-119.8.181.45/Windows/`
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

> **执行方法**：源码/函数级探针直调（`probe.mjs`）+ MCP stdio/remote 真机 + 真云 E2E（hcloud 实建实删）+ 最小权限只读子账号（test001）切换；每条用例证据落盘 `evidence/<case-id>/`（probe.mjs + stdout.log）。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `124 / 14 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `89.9%` |
| P0 / P1 / P2 新增缺陷 | `3 / 8 / 3` |
| 红线（I 类）违规 | `0`（凭证读取/环境导出/SK 泄漏均被阻断，脱敏复核通过） |
| 资源释放 | `已归零`（ECS/VPC/子网/OBS/FunctionGraph 实建实删，零残留） |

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
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链静默降级 | `src/update-registry.ts:403` queryDistTagsSync（:412 npm view dist-tags）Windows 返回 null | 待提单 |
| 2 | P2 | `D1-68` | D1安装 | 图标离线与区域环境变量优先级 | `src/auth/credential-resolver.ts:32` HW_REGION 抢先 HUAWEICLOUD_REGION | 待提单 |
| 3 | P1 | `D2-10` | D2认证 | show_profile_redacted --cli-profile 格式错误 | `src/packs/huaweicloud-cli/tools.ts:73` args.push('--cli-profile', value) | 待提单 |
| 4 | P0 | `D4-19` | D4安全 | 确认流下风险预检未生效 | `src/hcloud-plan.ts:317` planHcloudCommand 未接入 evaluateCommandRisk | 待提单 |
| 5 | P0 | `D2-4` | D2认证 | 凭证脱敏展示命令失败 | `src/packs/huaweicloud-cli/tools.ts:73`（同 D2-10） | 待提单 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly_command 执行失败 | `src/packs/huaweicloud-cli/tools.ts` SDK 凭证源与 KooCLI profile 不一致 | 待提单 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node 双路径判定不一致 | `src/risk-rule-engine.ts` 前端分类与 wrapper 注入未对齐 | 待提单 |
| 8 | P2 | `D8-1` | D8质量 | 技能文档存在失效本地链接 | `skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` references/skill-feedback.md 缺失 | 待提单 |
| 9 | P2 | `D8-9` | D8质量 | sanitizeValue 未移除敏感值 | `src/telemetry/telemetry-values.ts:27` 仅去控制字符 | 待提单 |
| 10 | P1 | `D9-1` | D9协议 | tools/list 数量与注册源不一致 | `src/tools.ts` tools/list 暴露 68 vs registry 71 | 待提单 |
| 11 | P1 | `D10-3` | D10评测 | 路由准确率 86.7% < 90% | `src/capability-catalog.ts:20` 缺 ECS/explain_error 关键词 | 待提单 |
| 12 | P1 | `EXP-D5-1-3` | D5客户端矩阵 | tools/list 数量与 schema 不符 | `src/tools.ts`（同 D9-1） | 待提单 |
| 13 | P1 | `EXP-E01` | D10评测 | serviceCatalog 未命中 ECS | `src/capability-catalog.ts:20` 缺 ECS 查询关键词 | 待提单 |
| 14 | P1 | `EXP-E08` | D10评测 | serviceCatalog 未命中 explain_error | `src/capability-catalog.ts:20` 缺 explain_error 关键词 | 待提单 |
| 15 | P0 | `D10-4` | D10评测 | 风险规则库与契约漂移（SPEC） | `safety/rules/cloud-risk-rules.json` 15 deny+14 warn vs 契约 9+7 | 待裁决 |
| 16 | P1 | `D2-16` | D2认证 | auth_switch import 审批门控（SPEC） | `src/approval-gate.ts:275` creds-import.json 纳入审批门控 | 待裁决 |
| 17 | P1 | `D9-9` | D9协议 | initialize 未声明取消能力（SPEC） | `src/mcp-server.ts` initialize capabilities 未声明取消 | 待裁决 |

### 根因详情

- **D1-39**：期望 `judgeUpdate` 返回非空 `distTags` 且 `result=ok`；实际 `result=check_failed`、`distTags=null`（`src/update-registry.ts:403/:412`）；证据 `evidence/D1-39/stdout.log`。
- **D2-4 / D2-10**：期望 `show_profile_redacted` 成功输出 `<redacted>`；实际 KooCLI `[USE_ERROR]参数default的格式错误`（`src/packs/huaweicloud-cli/tools.ts:73` 空格分隔两参数）；证据 `evidence/D2-4/stdout.log`、`evidence/D2-10/stdout.log`。
- **D4-19**：期望确认流含风险预检 findings；实际 `CreateSecurityGroupRule` 0.0.0.0/0:22 `decision=deny` 但 `findings=[]`（`src/hcloud-plan.ts:317` 未接入 risk-rule-engine）；证据 `evidence/D4-19/stdout.log`。
- **D3-B3**：期望只读执行与直连 hcloud 一致 `code=0`；实际 tool `ok=false APIGW.0301`、直连 `code=0`（凭证源不一致）；证据 `evidence/D3-B3/stdout.log`。
- **D4-8**：期望双路径同判定；实际 `src=deny / tool=warn`（`src/risk-rule-engine.ts`）；证据 `evidence/D4-8/stdout.log`。
- **D9-1 / EXP-D5-1-3**：期望 tools/list 数量=注册源；实际 `count=68 / registry=71`（`src/tools.ts`）；证据 `evidence/D9-1/stdout.log`、`evidence/EXP-D5-1-3/stdout.log`。
- **D10-3 / EXP-E01 / EXP-E08**：期望路由准确率 ≥90%；实际 86.7%（13/15），MISS ECS 查询与 explain_error（`src/capability-catalog.ts:20`）；证据对应 `evidence/*/stdout.log`。
- **D1-68**：期望 region 取 `HUAWEICLOUD_REGION`；实际 HW_REGION 抢先（`src/auth/credential-resolver.ts:32`）；证据 `evidence/D1-68/stdout.log`。
- **D8-1**：期望 0 失效本地链接；实际 1 处失效（`skills/huawei-cloud-rds-supabase-usage/SKILL.md:151`）；证据 `evidence/D8-1/stdout.log`。
- **D8-9**：期望敏感值 `<redacted>`；实际原文返回 `redacted=false`（`src/telemetry/telemetry-values.ts:27`）；证据 `evidence/D8-9/stdout.log`。
- **D10-4 / D2-16 / D9-9**：SPEC 契约漂移，根因见 FINDINGS.md #4/#13/#14，证据对应 `evidence/<case-id>/stdout.log`。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: b5a189fc0de14b6698a15949df34d5b9]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 5beeacc78e6f4797a4ff711958e6fa21]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："Credential validation failed before injection: IAM rejected the credentials (HTTP 401: {\"error_msg\":\"Incorrect IAM authentication information: Unauthorized\",\"error_code\":\"APIGW.0301\",\"request_id\":\"46b81064ccec188fedf8033b6577f4ee\"}\n). The AK/SK is invalid - check the SK for typos or expired security tokens." / "HDKIT_UPSTREAM_ERROR"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：无（D4-1/2/3/6/26 凭证读取、env 导出、明文 secret 调用均被阻断；遥测 sanitize 缺陷见 D8-9，未造成实际泄漏）
- [x] 写操作误判 read-only：无（D4-5 写操作均判 deny，D4-10 正常只读/普通操作未误杀）
- [x] 红线（I 类）违规：0
- [x] 脱敏复核：通过（redactSecrets/redactOutput 双路径均替换明文凭证且不误伤 region；D4-6/D4-26/D4-27）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS + VPC + 子网（D3-C1） | 1 台 c6.large.2 + VPC + 子网 | 已删除 | `zeroResidue=true`（ECS/VPC/子网全归零） |
| OBS 桶（D3-C2） | 1 个测试桶 | 已删除 | 列表归零 |
| VPC（D3-S2） | 1 个测试 VPC | 已删除 | `gone(vpcId)=true` |
| FunctionGraph 函数（D3-S6） | 1 个测试函数 | 已删除 | func_urn 调用后清理归零 |
| 只读子账号（D4-13） | 无（仅 ListServersDetails 只读） | n/a | count=1，无写操作 |

---

## 八、遗留与建议

- **P0 缺陷优先修复**：D1-39（Windows 升级检测）、D2-4/D2-10（`--cli-profile=value` 参数拼接）、D4-19（确认流接入风险预检）；D10-4 规则库/契约需裁决对齐。
- **P1**：D3-B3 凭证源统一、D4-8 双路径一致、D9-1/EXP-D5-1-3 tools/list 数量、D10-3/EXP-E01/EXP-E08 路由关键词补齐；D2-16/D9-9 两项 SPEC 待裁决。
- **P2**：D1-68 region 优先级、D8-1 失效链接、D8-9 sanitizeValue 敏感值脱敏。
- **BLOCKED 复测条件**：HDKIT 沙箱实名状态查询恢复 + 与 KooCLI profile 一致的 AK/SK + test001 RDS 写权限；恢复后补测 D3-C3/C6/C14/S4/S7。
