# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-09 05:10:25（北京时间）
> **执行归档**：`results/OpenCode/2026-12-09-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.1（npm latest 正式版）+ gitHead 33770c9c` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：探针直调（node evidence/<case-id>/probe.mjs 真实运行 huaweicloud-devkit@2.0.1 源码包 dist）+ MCP stdio 真机（initialize / tools/list / tools/call）+ 真云 E2E（ECS/VPC/子网/FunctionGraph/OBS 最低配置创建→删除→归零；只读子账号 test001 脱敏校验）；证据落盘 evidence/<case-id>/stdout.log。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `125 / 13 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `90.6%` |
| P0 / P1 / P2 新增缺陷 | `3 / 8 / 2` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `已归零（ECS/VPC/子网/OBS/FunctionGraph 均删除，零残留）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `89` | 有证据且通过 PASS 门禁 |
| FAIL | `10` | 不符预期，根因见缺陷清单 |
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
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `plugins/huaweicloud-core/src/update-registry.ts:403` queryDistTagsSync 调 spawnSync('npm ... dist-tags --json') 返回 null，`:40` parseDistTagsOutput 解析 null → judgeUpdate result=check_failed（distTags=null） | FAIL |
| 2 | P2 | `D1-68` | D1安装 | 图标离线与区域环境变量 | region 优先级判定 HW_REGION 抢先 HUAWEICLOUD_REGION，iconSource=snapshot region=cn-north-4 regionOk=false | FAIL |
| 3 | P1 | `D2-10` | D2认证 | R7 current档跟随 | `plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` args.push('--cli-profile', String(profile)) 以两参数形式 → KooCLI [USE_ERROR] 参数 default 格式错误（应为 --cli-profile=default） | FAIL |
| 4 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `plugins/huaweicloud-core/src/hcloud-plan.ts:311` planHcloudCommand 未接入 src/risk-rule-engine.ts evaluateCommandRisk，classification.decision=deny 但 findings=[] → 预检未生效 | FAIL |
| 5 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | 同 D2-10：show_profile_redacted 携带 --cli-profile 空格分隔 → 无法验证脱敏；ok=false errorCode=PARAM_ERROR（无凭证泄漏，leak=false） | FAIL |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly脱敏执行 | run_readonly_command tool ok=false APIGW.0301 Unauthorized，而直连 hcloud ECS ListServersDetails code=0 → 阻断层与直连不一致 | FAIL |
| 7 | P1 | `D4-8` | D4安全 | Python/Node策略一致 | 双路径判定不一致 src=deny, tool=warn（前端拦截层与 wrapper 未对齐） | FAIL |
| 8 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | telemetry sanitizeValue 未移除 AK/SK/token 等敏感值（仅去控制字符），rated=false installId stable=true | FAIL |
| 9 | P1 | `D9-1` | D9协议 | tools/list合规 | tools/list count=57 registry=63 schema 校验不通过；tools/list 实际与已注册不符 | FAIL |
| 10 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | serviceCatalog 路由准确率 86.7% < 90%（13/15 命中），MISS: EXP-E01, EXP-E08 | FAIL |
| 11 | P1 | `EXP-D5-1-3` |  |  | 同 D9-1：tools/list count=57 registry=63 数量/schema 不符 | FAIL |
| 12 | P1 | `EXP-E01` |  |  | 未命中 ECS，serviceCatalog 返回兜底（fallback=true, baseline MISS） | FAIL |
| 13 | P1 | `EXP-E08` |  |  | 未命中 explain_error，serviceCatalog 返回兜底（fallback=true, baseline MISS） | FAIL |

### 根因详情

- **D1-39 P0（FAIL）**：`plugins/huaweicloud-core/src/update-registry.ts:403` queryDistTagsSync 调 spawnSync('npm ... dist-tags --json') 返回 null，`:40` parseDistTagsOutput 解析 null → judgeUpdate result=check_failed（distTags=null）；证据 `evidence/D1-39/stdout.log`
- **D1-68 P2（FAIL）**：region 优先级判定 HW_REGION 抢先 HUAWEICLOUD_REGION，iconSource=snapshot region=cn-north-4 regionOk=false；证据 `evidence/D1-68/stdout.log`
- **D2-10 P1（FAIL）**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` args.push('--cli-profile', String(profile)) 以两参数形式 → KooCLI [USE_ERROR] 参数 default 格式错误（应为 --cli-profile=default）；证据 `evidence/D2-10/stdout.log`
- **D4-19 P0（FAIL）**：`plugins/huaweicloud-core/src/hcloud-plan.ts:311` planHcloudCommand 未接入 src/risk-rule-engine.ts evaluateCommandRisk，classification.decision=deny 但 findings=[] → 预检未生效；证据 `evidence/D4-19/stdout.log`
- **D2-4 P0（FAIL）**：同 D2-10：show_profile_redacted 携带 --cli-profile 空格分隔 → 无法验证脱敏；ok=false errorCode=PARAM_ERROR（无凭证泄漏，leak=false）；证据 `evidence/D2-4/stdout.log`
- **D3-B3 P1（FAIL）**：run_readonly_command tool ok=false APIGW.0301 Unauthorized，而直连 hcloud ECS ListServersDetails code=0 → 阻断层与直连不一致；证据 `evidence/D3-B3/stdout.log`
- **D4-8 P1（FAIL）**：双路径判定不一致 src=deny, tool=warn（前端拦截层与 wrapper 未对齐）；证据 `evidence/D4-8/stdout.log`
- **D8-9 P2（FAIL）**：telemetry sanitizeValue 未移除 AK/SK/token 等敏感值（仅去控制字符），rated=false installId stable=true；证据 `evidence/D8-9/stdout.log`
- **D9-1 P1（FAIL）**：tools/list count=57 registry=63 schema 校验不通过；tools/list 实际与已注册不符；证据 `evidence/D9-1/stdout.log`
- **D10-3 P1（FAIL）**：serviceCatalog 路由准确率 86.7% < 90%（13/15 命中），MISS: EXP-E01, EXP-E08；证据 `evidence/D10-3/stdout.log`
- **EXP-D5-1-3 P1（FAIL）**：同 D9-1：tools/list count=57 registry=63 数量/schema 不符；证据 `evidence/EXP-D5-1-3/stdout.log`
- **EXP-E01 P1（FAIL）**：未命中 ECS，serviceCatalog 返回兜底（fallback=true, baseline MISS）；证据 `evidence/EXP-E01/stdout.log`
- **EXP-E08 P1（FAIL）**：未命中 explain_error，serviceCatalog 返回兜底（fallback=true, baseline MISS）；证据 `evidence/EXP-E08/stdout.log`
- **D10-4 P0（SPEC-MISMATCH）**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 实为 15 deny + 14 warn（契约 9+7，warn 多 7 条）；证据 `evidence/D10-4/stdout.log`
- **D2-16 P1（SPEC-MISMATCH）**：auth_switch import 引入 USER_CONFIRMATION_REQUIRED，契约由“立即擦除”漂移为“审批后擦除”；证据 `evidence/D2-16/stdout.log`
- **D9-9 P1（SPEC-MISMATCH）**：initialize capabilities 未声明取消能力（capabilities={"tools":{"listChanged":true}}），设计要求的取消能力 -32000 断言无实现依据；证据 `evidence/D9-9/stdout.log`

期望：每条用例的可判定断言（错误码/字段/返回值）达标；实际：见上根因；证据：`evidence/<case-id>/stdout.log`。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 73bffc152c944245b17fef8e5e05269e]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 2fd4bdd8377345aa8955843156d6485e]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："ASK_CONFIRMATION_REQUIRED" / "ASK_CONFIRMATION_REQUIRED"；解除条件：HDKIT 服务恢复 |
| `D3-S4` | D3功能 | 场景-领券闭环 | 代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D4-26 findings.evidence 全 <redacted>；D4-27 redactSecrets/redactOutput 双路径替换；D2-4 leak=false）
- [x] 写操作误判 read-only：`无`（D4-5 Create/Delete 均 deny；D4-10 只读操作不误杀）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`PASS`（D4-6/D4-27 通过；D8-9 遥测值脱敏缺失为 P2 缺陷）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS/VPC/子网 | D3-C1 创建→ACTIVE→删除 | 已销毁 | 归零通过（零残留） |
| VPC/子网 | D3-S2 创建（未确认删除不生效）→清理 | 已销毁 | 归零通过 |
| OBS 桶 | D3-C2 创建（含 LocationConstraint）→删除 | 已销毁 | 归零通过 |
| FunctionGraph | D3-S6 创建→调用→删除 | 已销毁 | 归零通过 |
| ECS 实例（RDS 前置） | D3-S7 未创建（test001 无 RDS 写权限） | — | 未创建，无残留 |
| 风险预检（D4-19） | 预检未生效，未实际创建 | — | 无残留 |

> 真机用例均为最低配置创建→测后删除→归零验证；只删本次创建资源，云端零残留。



---

## 八、遗留与建议

- SPEC 漂移（D2-16 / D9-9 / D10-4）需统一裁决契约以哪一侧为准后修复。
- D9-1 / EXP-D5-1-3：tools/list 计数 57 vs registry 63 需核对注册表并补齐 schema。
- D10-3 / EXP-E01 / EXP-E08：serviceCatalog 兜底缺陷需补 ECS / explain_error 路由。
- D9-3 今日已 PASS（昨日 FAIL），提示 probe 对 content 数组依赖已修复，建议保留回归。
- D1-39：update-registry distTags 在 Windows/npm 下为 null，与上游 #1063/#761/#690 同根。