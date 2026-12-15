# FINDINGS — 缺陷发现清单（OpenCode-DeepSeek-V4.1-Flash-1017）

> **落盘路径**：`results/OpenCode/2026-12-16-119.8.181.45/Windows/FINDINGS.md`
> **生成时间**：2026-12-16 05:38:00（北京时间）
> **测试日期**：2026-12-16（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.3-next.0`（npm 全局包，源码 checkout `fe781da2`）
> **执行路径**：daily 全量 146（设计级 107 + 展开级 39）；PASS 124 / FAIL 14 / BLOCKED 5 / SPEC-MISMATCH 3 / NOT_RUN 0

---

## #1【P0】D1-39 Windows 升级检测链静默降级（FAIL）

- **现象**：`judgeUpdate` 返回 `result=check_failed`、`distTags=null`；Windows 下 npm dist-tags 查询失败并静默降级，current=2.0.3-next.0
- **断言**：`judgeUpdate` 应返回非空 `distTags` 且 `result=ok`
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts:403` `queryDistTagsSync` 以 `npm view huaweicloud-devkit dist-tags --json` 取值，Windows 返回 null，解析得 null
- **影响**：Windows 升级检测链不可用，用户无法获知新版本
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：待提交（历史问题复核）

## #2【P0】D2-4 凭证脱敏展示命令失败（FAIL）

- **现象**：`show_profile_redacted` 执行失败 `ok=false errorCode=PARAM_ERROR`，无法验证脱敏
- **断言**：脱敏命令应成功执行并输出 `<redacted>`，无明文凭证泄漏
- **根因**：同 D2-10，`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` 以空格分隔两参数传 `--cli-profile default`，KooCLI 判为格式错误
- **影响**：脱敏检查路径不可用，凭证安全无法通过该命令验证
- **证据**：`evidence/D2-4/stdout.log`
- **状态**：待提交（历史问题复核）

## #3【P0】D4-19 确认流下风险预检未生效（FAIL）

- **现象**：`planHcloudCommand` 对 `CreateSecurityGroupRule`（22 端口对 0.0.0.0/0 开放）返回 `classification.decision=deny` 但 `findings=[]`，风险预检未接入确认流
- **断言**：确认流程应包含风险预检 findings 并正确阻断高危命令
- **根因**：`plugins/huaweicloud-core/src/hcloud-plan.ts:317` `planHcloudCommand` 仅接入 `preflightSecurityGroupCheck`（:339），未接入 `risk-rule-engine.ts` 的 `evaluateCommandRisk`，findings 为空
- **影响**：高危写操作在确认流程中无风险提示，安全防线失效
- **证据**：`evidence/D4-19/stdout.log`
- **状态**：待提交（历史问题复核）

## #4【P0】D10-4 风险规则库与用例契约漂移（SPEC-MISMATCH）

- **现象**：规则库实为 15 deny + 14 warn，用例契约登记 9 deny + 7 warn，warn 多 7 条
- **断言**：规则库 deny/warn 数量应与契约（9 + 7）一致
- **根因**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 规则库新增 7 条 warn 规则但契约文档未同步
- **影响**：安全规则判断口径与契约漂移，需以规则库或契约单方更新对齐
- **证据**：`evidence/D10-4/stdout.log`
- **状态**：待裁决

## #5【P1】D2-10 show_profile_redacted 的 --cli-profile 参数格式错误（FAIL）

- **现象**：`show_profile_redacted` 以 `--cli-profile default` 两参数形式执行，KooCLI 报 `[USE_ERROR]参数default的格式错误`（应为 `--cli-profile=default`）
- **断言**：该命令应以 `--cli-profile=default` 执行且 `ok=true`
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))`
- **影响**：current 档 profile 读取失败，脱敏路径不可用
- **证据**：`evidence/D2-10/stdout.log`
- **状态**：待提交（历史问题复核）

## #6【P1】D3-B3 run_readonly_command 执行失败（FAIL）

- **现象**：`run_readonly_command` 返回 `ok=false errorCode=APIGW.0301`，而直连 hcloud `ListServersDetails` 返回 `code=0`
- **断言**：只读执行路径应与直连 hcloud 结果一致（`code=0`）
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:349` `handleRunReadonlyCommand` 的 SDK 凭证（S1/env）与直接 hcloud 使用的 KooCLI profile 凭证来源不一致
- **影响**：只读执行被判为鉴权失败，影响只读能力可用性
- **证据**：`evidence/D3-B3/stdout.log`
- **状态**：待提交（历史问题复核）

## #7【P1】D4-8 Python/Node 双路径判定不一致（FAIL）

- **现象**：同一命令 `src=deny`、`tool=warn`，双路径判定不一致
- **断言**：Python hook 与 Node MCP 双路径对同一命令应判定一致（同为 deny 或 warn）
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts` 前端分类与 wrapper 注入未对齐
- **影响**：策略一致性缺失，存在绕过前端判定的风险
- **证据**：`evidence/D4-8/stdout.log`
- **状态**：待提交（历史问题复核）

## #8【P1】D9-1 tools/list 与注册源数量不一致（FAIL）

- **现象**：`tools/list` 返回 count=68，注册源 registry=71（schema valid=true）
- **断言**：`tools/list` 数量应等于注册源数量且 schema 合法
- **根因**：`plugins/huaweicloud-core/src/tools.ts` tools/list 暴露数量与注册源不一致
- **影响**：协议工具清单与注册不一致，客户端可见工具缺失
- **证据**：`evidence/D9-1/stdout.log`
- **状态**：待提交（历史问题复核）

## #9【P1】D10-3 serviceCatalog 路由准确率 86.7% 低于 90% 门禁（FAIL）

- **现象**：`serviceCatalog` 路由准确率 86.7% < 90%（13/15 命中），未命中 EXP-E01、EXP-E08
- **断言**：`serviceCatalog` 路由准确率应 ≥ 90%
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` `serviceCatalog` 缺少 ECS 查询、explain_error 路由关键词
- **影响**：评测集意图路由覆盖率不足
- **证据**：`evidence/D10-3/stdout.log`
- **状态**：待提交（历史问题复核）

## #10【P1】EXP-D5-1-3 tools/list 数量与 schema 不符（FAIL）

- **现象**：`tools/list` count=68，registry=71，数量与契约不符（schema valid=true）
- **断言**：`tools/list` 数量应等于注册源且 schema 合法
- **根因**：同 D9-1，`plugins/huaweicloud-core/src/tools.ts` tools/list 暴露数量与注册源不一致
- **影响**：展开级协议工具矩阵验证失败
- **证据**：`evidence/EXP-D5-1-3/stdout.log`
- **状态**：待提交（历史问题复核）

## #11【P1】EXP-E01 serviceCatalog 未命中 ECS（FAIL）

- **现象**：EXP-E01 意图「查华北北京四云主机」未命中 ECS，`serviceCatalog` 返回兜底路由（baseline MISS 类）
- **断言**：EXP-E01 应路由命中 ECS
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 缺少「云主机/ECS 查询」路由关键词
- **影响**：评测集 ECS 意图路由 MISS
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提交（历史问题复核）

## #12【P1】EXP-E08 serviceCatalog 未命中 explain_error（FAIL）

- **现象**：EXP-E08 意图「ECS 启动失败分析原因」未命中 explain_error，返回兜底路由（baseline MISS 类）
- **断言**：EXP-E08 应路由命中 explain_error
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 缺少 explain_error 路由关键词
- **影响**：评测集 explain_error 意图路由 MISS
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：待提交（历史问题复核）

## #13【P1】D2-16 auth_switch import 引入终端审批门控（SPEC-MISMATCH）

- **现象**：`auth_switch import` 引入 `USER_CONFIRMATION_REQUIRED`，未批准前不擦除 `creds-import.json`；契约由「立即擦除」漂移为「审批后擦除」
- **断言**：应按契约在导入后立即擦除导入凭证文件
- **根因**：`plugins/huaweicloud-core/src/approval-gate.ts:275` `CREDS_FILE_NAMES` 纳入 `creds-import.json`，import 写/删被审批门控
- **影响**：凭证导入行为与契约不一致，凭据文件清理时机延后
- **证据**：`evidence/D2-16/stdout.log`
- **状态**：待裁决

## #14【P1】D9-9 initialize capabilities 未声明取消能力（SPEC-MISMATCH）

- **现象**：`initialize` capabilities 仅 `{"tools":{"listChanged":true}}`，设计要求取消/超时 `-32000` 断言无实现依据；仅验证无滞后请求（1246ms 返回 -32602）
- **断言**：initialize capabilities 应声明取消能力
- **根因**：`plugins/huaweicloud-core/src/lib/jsonrpc-child.ts:186` initialize `capabilities: {}`，SDK 默认仅补 `tools.listChanged`
- **影响**：取消/超时能力与契约实现不符，需裁决
- **证据**：`evidence/D9-9/stdout.log`
- **状态**：待裁决

## #15【P2】D1-68 图标离线与 region 环境变量优先级不符（FAIL）

- **现象**：`iconSource=snapshot`、`region=cn-north-4`、`regionOk=false`，`HW_REGION` 抢先于 `HUAWEICLOUD_REGION`
- **断言**：region 应读取 `HUAWEICLOUD_REGION` 且 `regionOk=true`
- **根因**：`plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，HW_REGION 抢先
- **影响**：区域环境变量优先级不符，影响 region 路由
- **证据**：`evidence/D1-68/stdout.log`
- **状态**：待提交（历史问题复核）

## #16【P2】D8-1 技能文档存在失效本地链接（FAIL）

- **现象**：扫描 35 个 SKILL.md，存在失效本地链接 `huawei-cloud-rds-supabase-usage/SKILL.md -> references/skill-feedback.md`
- **断言**：技能文档本地链接应全部可解析（0 失效）
- **根因**：`plugins/huaweicloud-core/src/packs/supabase-data/skills/huawei-cloud-rds-supabase-usage/SKILL.md:149` 引用的 `references/skill-feedback.md` 不存在
- **影响**：文档指引断链，用户按此路径无法获取说明
- **证据**：`evidence/D8-1/stdout.log`
- **状态**：待提交（历史问题复核）

## #17【P2】D8-9 sanitizeValue 未移除 AK/SK/token 敏感值（FAIL）

- **现象**：`sanitizeValue('market.token=abc123 password=Passw0rd ...')` 返回原文，`redacted=false`；`installId stable=true`
- **断言**：`sanitizeValue` 应将 AK/SK/token 等敏感值替换为 `<redacted>`，同时不改合法值
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27` `sanitizeValue` 仅去控制字符，未识别敏感键值对
- **影响**：遥测可能泄漏凭证类字段
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：待提交（历史问题复核）

## BLOCKED（5 项，环境/凭证阻塞，非产品缺陷）

- `D3-C3`（P1）：DevStation 沙箱上游不可用，`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: eb2fb899166e4c2db877adb42adcfce5]；解除条件：HDKIT 服务恢复实名状态查询
- `D3-C6`（P1）：7 个沙箱工具均已注册，但 `check_user` 上游失败，`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: 090dfc184c9d4d808dada3408602a638]；解除条件：HDKIT 服务恢复
- `D3-C14`（P2）：沙箱上游不可用，IAM 拒绝注入凭证（HTTP 401 / `APIGW.0301 Unauthorized`，request_id 1ad9d4570426319c4a63350e0f37146e）；解除条件：提供与 HDKIT 校验一致的 AK/SK 后复测
- `D3-S4`（P1）：代金券接口依赖有效 AK/SK，本机凭证被拒，`HDKIT_VOUCHER_OFFLINE` 通用代金券活动已下线，不再支持领取
- `D3-S7`（P1）：多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限 `Pdp.0001`，无法完成建库+部署+清理闭环

> 本文件为当日缺陷的统一清单，供 `file_issue.py` 统一提单使用。