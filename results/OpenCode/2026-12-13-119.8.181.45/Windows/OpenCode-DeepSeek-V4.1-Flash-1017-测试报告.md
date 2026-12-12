# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-13 05:11:54（北京时间）
> **执行归档**：`results/OpenCode/2026-12-13-119.8.181.45/Windows/`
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

1. **D1-39（P0, FAIL）**：期望 judgeUpdate 返回非空 distTags 且 result=ok；实际 result=check_failed、distTags=null。根因 `update-registry.ts:403` 在 Windows 下 npm dist-tags 子进程返回 null 并静默降级。证据 `evidence/D1-39/stdout.log`。
2. **D2-4（P0, FAIL）**：期望 show_profile_redacted 成功并输出 `<redacted>`；实际 ok=false / PARAM_ERROR。根因同 D2-10（`packs/huaweicloud-cli/tools.ts:73` 参数空格分隔）。证据 `evidence/D2-4/stdout.log`。
3. **D4-19（P0, FAIL）**：期望确认流包含风险预检并阻断高危命令；实际 classification.decision=deny 但 findings=[]。根因 `hcloud-plan.ts:317` 未接 `risk-rule-engine.evaluateCommandRisk`。证据 `evidence/D4-19/stdout.log`。
4. **D1-68（P2, FAIL）**：期望 region 读取 HUAWEICLOUD_REGION；实际 HW_REGION 抢先，regionOk=false。根因 `auth/credential-resolver.ts:32`。证据 `evidence/D1-68/stdout.log`。
5. **D2-10（P1, FAIL）**：期望 `--cli-profile=default`；实际两参数被 KooCLI 判格式错误。根因 `packs/huaweicloud-cli/tools.ts:73`。证据 `evidence/D2-10/stdout.log`。
6. **D3-B3（P1, FAIL）**：期望 run_readonly_command 与直连 hcloud 一致返回 code=0；实际 ok=false / APIGW.0301。根因工具凭证来源与 KooCLI profile 不一致。证据 `evidence/D3-B3/stdout.log`。
7. **D4-8（P1, FAIL）**：期望 Python/Node 双路径同判定；实际 src=deny、tool=warn。根因 `risk-rule-engine.ts` 双路径未对齐。证据 `evidence/D4-8/stdout.log`。
8. **D8-1（P2, FAIL）**：期望 35 个 SKILL.md 本地链接 0 失效；实际 1 条失效（rds-supabase usage -> references/skill-feedback.md）。根因该 SKILL.md:151。证据 `evidence/D8-1/stdout.log`。
9. **D8-9（P2, FAIL）**：期望 sanitizeValue 脱敏 AK/SK/token；实际 redacted=false。根因 `telemetry/telemetry-values.ts:27`。证据 `evidence/D8-9/stdout.log`。
10. **D9-1（P1, FAIL）**：期望 tools/list 数量=注册源且 schema 合法；实际 count=68、registry=71。根因 `src/tools.ts` 暴露与注册不一致。证据 `evidence/D9-1/stdout.log`。
11. **D10-3（P1, FAIL）**：期望路由准确率 ≥90%；实际 86.7%（13/15），MISS EXP-E01/EXP-E08。根因 `capability-catalog.ts:20` 关键词缺失。证据 `evidence/D10-3/stdout.log`。
12. **EXP-D5-1-3（P1, FAIL）**：同 D9-1，count=68 vs registry=71。证据 `evidence/EXP-D5-1-3/stdout.log`。
13. **EXP-E01（P1, FAIL）**：期望路由命中 ECS，实际兜底 MISS。根因 `capability-catalog.ts:20`。证据 `evidence/EXP-E01/stdout.log`。
14. **EXP-E08（P1, FAIL）**：期望路由命中 explain_error，实际兜底 MISS。根因 `capability-catalog.ts:20`。证据 `evidence/EXP-E08/stdout.log`。

> SPEC-MISMATCH 3 项另见 `FINDINGS.md`：D10-4（规则库 15 deny+14 warn vs 契约 9+7）、D2-16（auth_switch import 审批门控漂移）、D9-9（initialize 未声明取消能力）。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: c773a1a562b74a9a9de5addbb164fca8]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 5220e57730284ed587ff188b45f8335d]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："Credential validation failed before injection: IAM rejected the credentials (HTTP 401: {\"error_msg\":\"Incorrect IAM authentication information: Unauthorized\",\"error_code\":\"APIGW.0301\",\"request_id\":\"6e4cc1b64dd500e4dec2bd374f742821\"}\n). The AK/SK is invalid - check the SK for typos or expired security tokens." / "HDKIT_UPSTREAM_ERROR"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D4-1/D4-2/D4-3/D4-6/D4-26/D4-27 全部阻断或脱敏）
- [x] 写操作误判 read-only：`0`（D4-5/D4-25 分类正确）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`未发现明文 AK/SK/token（D4-6/D4-26/D4-27 均 <redacted>）`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 1 台 c6.large.2（VPC+子网+SG） | 已删除 | ECS/subnet/VPC 均 gone，post.ecs=0，zeroResidue=true |
| VPC+子网（D3-S2） | 1 套 | 测试后删除 | stillThere=false，zeroResidue=true |
| OBS 桶（D3-C2） | 1 个 | 已删除 | 删除返回 204，afterList gone=true |
| FunctionGraph（D3-S6） | 1 个函数 | 已删除 | zeroResidue=true |
| EIP | 0 | - | ListPublicips total_count=0 |

> 只删本次创建资源；cloud 侧 ECS/子网/VPC/OBS/FunctionGraph 均归零，无本次残留。

---

## 八、遗留与建议

- **P0 修复优先**：D1-39 Windows 升级检测（dist-tags 解析失败）、D2-4 凭证脱敏命令不可用、D4-19 确认流风险预检未接入——建议本迭代修复后回归。
- **P1**：D2-10 / D3-B3 KooCLI 参数与凭证来源统一；D4-8 双路径判定对齐；D9-1 / EXP-D5-1-3 tools/list 数量与注册源对齐；D10-3 / EXP-E01 / EXP-E08 serviceCatalog 补 ECS、explain_error 关键词。
- **P2**：D1-68 region 环境变量优先级、D8-1 失效技能链接、D8-9 遥测脱敏。
- **SPEC 待裁决**：D10-4 规则数量契约、D2-16 import 审批门控、D9-9 initialize 取消能力声明，请维护者确认以实现还是契约为准。
- **BLOCKED（5）**：均为 DevStation/HDKIT 上游不可用或代金券活动下线，非产品缺陷；待上游恢复后补测 D3-C3/C6/C14/S4/S7。
