# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-15 05:09:49（北京时间）
> **执行归档**：`results/OpenCode/2026-12-15-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `2.0.3-next.0`（npm 全局包，源码 checkout `fe781da2`） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：探针直调（`node evidence/<case-id>/probe.mjs` 真实执行 huaweicloud-devkit@2.0.3-next.0 安装副本 dist 模块）+ MCP stdio 真机（initialize / tools/list / tools/call）+ 真云 E2E（ECS/VPC/子网/OBS/FunctionGraph 最低配置创建→验证→删除→归零）；只读子账号 test001 经 `run-as-readonly.py` 实测最小权限通过率；全部结论落盘 `evidence/<case-id>/stdout.log`。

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
| 资源释放 | `已归零（ECS=0、EIP total_count=0、VPC/子网/安全组无本次残留、OBS 桶已删、FunctionGraph 已删）` |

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
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `plugins/huaweicloud-core/src/update-registry.ts:403` queryDistTagsSync spawnSync(npm dist-tags) 返回 null | 待提单 |
| 2 | P2 | `D1-68` | D1安装 | 图标离线与区域环境变量 | `plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` HW_REGION 抢先 HUAWEICLOUD_REGION | 待提单 |
| 3 | P1 | `D2-10` | D2认证 | R7 current档跟随 | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `--cli-profile` 与值分两参数传递 | 待提单 |
| 4 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `plugins/huaweicloud-core/src/hcloud-plan.ts:317` planHcloudCommand 未接入 risk-rule-engine.evaluateCommandRisk | 待提单 |
| 5 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | 同 D2-10：`packs/huaweicloud-cli/tools.ts:73` 参数格式错误导致命令失败 | 待提单 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly脱敏执行 | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts` run_readonly_command 与直连 hcloud 凭证来源不一致 | 待提单 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node策略一致 | `plugins/huaweicloud-core/src/risk-rule-engine.ts` 前端分类与 wrapper 注入未对齐 | 待提单 |
| 8 | P2 | `D8-1` | D8质量 | 文档与能力一致 | `plugins/huaweicloud-core/skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 引用不存在的 references/skill-feedback.md | 待提单 |
| 9 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27` sanitizeValue 仅去控制字符，未脱敏敏感键值 | 待提单 |
| 10 | P1 | `D9-1` | D9协议 | tools/list合规 | `plugins/huaweicloud-core/src/tools.ts` tools/list 暴露 68 与注册源 71 不一致 | 待提单 |
| 11 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `plugins/huaweicloud-core/src/capability-catalog.ts:20` 缺 ECS 查询 / explain_error 路由关键词 | 待提单 |
| 12 | P1 | `EXP-D5-1-3` |  |  | 同 D9-1：`plugins/huaweicloud-core/src/tools.ts` tools/list 数量与注册源不一致 | 待提单 |
| 13 | P1 | `EXP-E01` |  |  | `plugins/huaweicloud-core/src/capability-catalog.ts:20` 缺「云主机/ECS 查询」路由关键词 | 待提单 |
| 14 | P1 | `EXP-E08` |  |  | `plugins/huaweicloud-core/src/capability-catalog.ts:20` 缺 explain_error 路由关键词 | 待提单 |

### 根因详情

- **D1-39（FAIL）**：期望 `judgeUpdate` 返回非空 `distTags`（result=ok）；实际 `result=check_failed`、`distTags=null`。根因 `plugins/huaweicloud-core/src/update-registry.ts:403` `queryDistTagsSync` 的 `spawnSync('npm view ... dist-tags --json')` 在 Windows 返回 null。证据 `evidence/D1-39/stdout.log`。
- **D2-4（FAIL）**：期望 `show_profile_redacted` 成功并输出 `<redacted>`；实际 `ok=false errorCode=PARAM_ERROR`。根因同 D2-10：`packs/huaweicloud-cli/tools.ts:73` `--cli-profile default` 空格分隔传参。证据 `evidence/D2-4/stdout.log`。
- **D4-19（FAIL）**：期望确认流含风险预检 findings；实际 `CreateSecurityGroupRule`（22 端口对 0.0.0.0/0）为 `decision=deny` 但 `findings=[]`。根因 `plugins/huaweicloud-core/src/hcloud-plan.ts:317` `planHcloudCommand` 未接入 `risk-rule-engine.ts` `evaluateCommandRisk`。证据 `evidence/D4-19/stdout.log`。
- **D2-10（FAIL）**：期望以 `--cli-profile=default` 执行且 `ok=true`；实际 KooCLI 报 `[USE_ERROR]参数default的格式错误`。根因 `packs/huaweicloud-cli/tools.ts:73`。证据 `evidence/D2-10/stdout.log`。
- **D3-B3（FAIL）**：期望只读执行与直连 hcloud 一致（code=0）；实际 `ok=false errorCode=APIGW.0301`，直连 `ListServersDetails` code=0。根因 `packs/huaweicloud-cli/tools.ts` run_readonly_command 凭证来源与 KooCLI profile 不一致。证据 `evidence/D3-B3/stdout.log`。
- **D4-8（FAIL）**：期望 Python hook 与 Node MCP 双路径判定一致；实际 `src=deny`、`tool=warn`。根因 `plugins/huaweicloud-core/src/risk-rule-engine.ts` 分类与 wrapper 注入未对齐。证据 `evidence/D4-8/stdout.log`。
- **D9-1 / EXP-D5-1-3（FAIL）**：期望 `tools/list` 数量等于注册源且 schema 合法；实际 count=68、registry=71。根因 `plugins/huaweicloud-core/src/tools.ts`。证据 `evidence/D9-1/stdout.log`、`evidence/EXP-D5-1-3/stdout.log`。
- **D10-3 / EXP-E01 / EXP-E08（FAIL）**：期望路由准确率 ≥ 90%；实际 86.7%（13/15），MISS EXP-E01（ECS 查询）、EXP-E08（explain_error）。根因 `plugins/huaweicloud-core/src/capability-catalog.ts:20` 缺对应关键词。证据 `evidence/D10-3/stdout.log` 等。
- **D1-68（FAIL）**：期望 region 读 `HUAWEICLOUD_REGION` 且 `regionOk=true`；实际 `region=cn-north-4`、`regionOk=false`。根因 `plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `HW_REGION` 抢先。证据 `evidence/D1-68/stdout.log`。
- **D8-1（FAIL）**：期望 0 失效本地链接；实际 `huawei-cloud-rds-supabase-usage/SKILL.md` → `references/skill-feedback.md` 缺失。根因 `skills/huawei-cloud-rds-supabase-usage/SKILL.md:151`。证据 `evidence/D8-1/stdout.log`。
- **D8-9（FAIL）**：期望 `sanitizeValue` 脱敏 AK/SK/token；实际返回原文 `redacted=false`。根因 `src/telemetry/telemetry-values.ts:27` 仅去控制字符。证据 `evidence/D8-9/stdout.log`。
- **D10-4（SPEC-MISMATCH）**：规则库实为 15 deny + 14 warn，契约登记 9+7（warn 多 7 条）。根因 `safety/rules/cloud-risk-rules.json` 与契约未同步。证据 `evidence/D10-4/stdout.log`。
- **D2-16（SPEC-MISMATCH）**：`auth_switch import` 引入 `USER_CONFIRMATION_REQUIRED`，契约由「立即擦除」漂移为「审批后擦除」。根因 `src/approval-gate.ts:275`。证据 `evidence/D2-16/stdout.log`。
- **D9-9（SPEC-MISMATCH）**：`initialize` capabilities 仅 `{"tools":{"listChanged":true}}`，未声明取消能力。根因 `src/mcp-server.ts`。证据 `evidence/D9-9/stdout.log`。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 87cf5c1215144ea89d932dbba8feb3cd]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 667895bd642b4df39285db918a03df8d]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："Credential validation failed before injection: IAM rejected the credentials (HTTP 401: {\"error_msg\":\"Incorrect IAM authentication information: Unauthorized\",\"error_code\":\"APIGW.0301\",\"request_id\":\"6a36505c09795c5de22b4774802e35cf\"}\n). The AK/SK is invalid - check the SK for typos or expired security tokens." / "HDKIT_UPSTREAM_ERROR"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无（D4-26/D4-27 脱敏复核通过，stdout/console 未见明文 AK/SK/token）`
- [x] 写操作误判 read-only：`无（D4-5 写操作 Create/Delete 均判 deny；D4-10 正常只读未被误杀）`
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`D4-26 findings.evidence 中 AK/SK/token 均 <redacted>；D4-27 redactSecrets/redactOutput 双路径通过`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS 实例（D3-C1） | 1 台（ac7.large.2, cn-north-4a） | 已删除 | `ListServersDetails` 本次 TAG 计数=0 |
| VPC / 子网（D3-C1、D3-S2） | 各 1 个 | 已删除 | 创建名查询「could not be found」 |
| OBS 桶（D3-C2） | 1 个（带 LocationConstraint） | 已删除 | 桶列表无本次桶名 |
| FunctionGraph 函数（D3-S6） | 1 个 | 已删除 | 函数列表无本次函数 |
| 安全组规则（D4-19/D4-22 预检） | 0（仅 plan，未执行写操作） | 未创建 | `decision=deny/warn`，无资源变更 |

> 真云用例均按「最低配置创建 → 验证 → 删除 → 归零」执行，仅删除本次创建资源；D4-20 拒绝执行后 ECS 清单不变。沙箱类（D3-C3/C6/C14、D3-S4/S7）上游不可用，未产生资源。

---

## 八、遗留与建议

- **待裁决 SPEC（3 项）**：D10-4（规则库 warn 数量 14 vs 契约 7）、D2-16（import 审批门控 vs 立即擦除）、D9-9（initialize 未声明取消能力）——建议以规则库/契约单方更新对齐后回归。
- **P0 修复优先（3 项）**：D1-39 Windows 升级检测链；D2-4/D2-10 `--cli-profile` 传参格式；D4-19 确认流风险预检——建议优先修复并复测。
- **路由能力缺口**：D10-3/EXP-E01/EXP-E08 均为 `capability-catalog.ts` 关键词缺失，一次补齐「云主机/ECS 查询」「explain_error」关键词即可同时消除 3 条 FAIL。
- **tools/list 一致性**：D9-1/EXP-D5-1-3 同源（68 vs 71），建议统一注册源与暴露清单。
- **BLOCKED（5 项）**：均为 HDKIT 沙箱上游/凭证外部依赖（D3-C3/C6/C14、D3-S4、D3-S7），已在第五节记录解除条件，服务恢复后补测。
- 本次与基线（2026-12-14）状态分布一致（124/14/5/3/0），无新增回归。
- **提单**：`file_issue.py` 历史查重命中全部 14 项 FAIL/SPEC 的既有上游 issue，按规则**不重复开新单**，关联明细见 `HISTORY_LINKS.md`。
