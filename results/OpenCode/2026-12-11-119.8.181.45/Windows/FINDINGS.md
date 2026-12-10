# FINDINGS — 缺陷发现清单（OpenCode-DeepSeek-V4.1-Flash-1017）

> **落盘路径**：`results/OpenCode/2026-12-11-119.8.181.45/Windows/FINDINGS.md`
> **生成时间**：2026-12-11 05:20:00（北京时间）
> **测试日期**：2026-12-11（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.2`（npm latest 正式版，gitHead `5f061199` / tag `v2.0.2`）
> **执行路径**：daily 全量 146（设计级 107 + 展开级 39）；PASS 124 / FAIL 14 / BLOCKED 5 / SPEC-MISMATCH 3 / NOT_RUN 0

---

## #1【P0】D1-39 Windows 升级检测链静默降级（FAIL）

- **现象**：`judgeUpdate` 返回 `result=check_failed`、`distTags=null`；Windows 环境下 npm dist-tags 查询失败，静默降级
- **断言**：`judgeUpdate` 应返回非空 `distTags` 且 `result=ok`（能判定是否有新版本）
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts:403` `queryDistTagsSync` 用 `spawnSync('npm ... dist-tags --json')` 在 Windows 返回 null，解析得 null
- **影响**：Windows 升级检测链不可用，用户无法获知新版本
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：待提交

## #2【P0】D2-4 凭证脱敏展示命令失败（FAIL）

- **现象**：`show_profile_redacted` 执行失败 `ok=false errorCode=PARAM_ERROR`，无法验证脱敏（`leak=false` 仅说明未泄漏）
- **断言**：脱敏命令应成功执行并输出 `<redacted>`，无明文凭证泄漏
- **根因**：同 D2-10，`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` 以空格分隔两参数传 `--cli-profile default`，KooCLI 判为格式错误
- **影响**：脱敏检查路径不可用，凭证安全无法通过该命令验证
- **证据**：`evidence/D2-4/stdout.log`
- **状态**：待提交

## #3【P0】D4-19 确认流下风险预检未生效（FAIL）

- **现象**：`planHcloudCommand` / 确认流程 `classification.decision=deny` 但 `findings=[]`，风险预检未接入确认流
- **断言**：确认流程应包含风险预检 findings 并正确阻断高危命令
- **根因**：`plugins/huaweicloud-core/src/hcloud-plan.ts:317` `planHcloudCommand` 未接入 `risk-rule-engine.ts` 的 `evaluateCommandRisk`
- **影响**：高危操作可能在确认流被放行，安全红线风险
- **证据**：`evidence/D4-19/stdout.log`
- **状态**：待提交

## #4【P0】D10-4 风险规则库与用例契约漂移（SPEC-MISMATCH）

- **现象**：规则库实为 15 deny + 14 warn，用例契约标注 9 deny + 7 warn，warn 多 7 条
- **断言**：规则库 deny/warn 数量应与设计契约（9 + 7）一致
- **根因**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 相较用例契约新增 7 条 warn 规则，契约未同步
- **影响**：安全规则判定口径与设计漂移，需裁决以哪一方为准
- **证据**：`evidence/D10-4/stdout.log`
- **状态**：待裁决

## #5【P1】D2-10 show_profile_redacted 的 --cli-profile 参数格式错误（FAIL）

- **现象**：`show_profile_redacted` 以 `--cli-profile default` 两参数执行，KooCLI 返回 `[USE_ERROR]参数default的格式错误`（应为 `--cli-profile=default`）
- **断言**：命令应生成 `--cli-profile=default` 且 `ok=true`
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))`
- **影响**：current 档 profile 跟随失败，脱敏路径不可用
- **证据**：`evidence/D2-10/stdout.log`
- **状态**：待提交

## #6【P1】D3-B3 run_readonly_command 未成功执行（FAIL）

- **现象**：`run_readonly_command` 工具 `ok=false errorCode=APIGW.0301`，而直连 hcloud `ListServersDetails` 返回 `code=0`
- **断言**：只读执行路径应与直连 hcloud 结果一致（`code=0`）
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts` run_readonly_command 走 SDK 明文凭证（S1/env），直连 hcloud 走 KooCLI 加密 profile；两条凭证来源不一致，S1 明文对已失效而 profile 仍有效
- **影响**：只读执行被误报为鉴权失败，影响只读能力可用性
- **证据**：`evidence/D3-B3/stdout.log`
- **状态**：待提交

## #7【P1】D4-8 Python/Node 双路径判定不一致（FAIL）

- **现象**：同一输入 `src=deny`、`tool=warn`，双路径判定不一致
- **断言**：Python hook 与 Node MCP 双路径对同一输入应判定一致（同为 deny 或 warn）
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts` 前端分类与 wrapper 注入未对齐
- **影响**：策略一致性缺失，攻击面可能绕过前端判定
- **证据**：`evidence/D4-8/stdout.log`
- **状态**：待提交

## #8【P1】D9-1 tools/list 数量与注册源不一致（FAIL）

- **现象**：`tools/list` 返回 count=59，而注册源 registry=71，schema 合法但数量不符
- **断言**：`tools/list` 数量应等于 tools 注册源数量且 schema 合法
- **根因**：`plugins/huaweicloud-core/src/tools.ts` tools/list 暴露集合与注册源存在差异
- **影响**：协议工具清单与注册不一致，客户端可见工具缺失
- **证据**：`evidence/D9-1/stdout.log`
- **状态**：待提交

## #9【P1】D10-3 serviceCatalog 路由准确率 86.7% 低于 90% 门禁（FAIL）

- **现象**：`serviceCatalog` 路由准确率 86.7% < 90%（13/15 命中），未命中 EXP-E01、EXP-E08
- **断言**：`serviceCatalog` 路由准确率应 ≥ 90%
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` `serviceCatalog` 缺少 ECS 查询与 explain_error 路由关键词
- **影响**：评测集意图路由命中率不足
- **证据**：`evidence/D10-3/stdout.log`
- **状态**：待提交

## #10【P1】EXP-D5-1-3 tools/list 数量与 schema 不符（FAIL）

- **现象**：`tools/list` count=59、registry=71，数量/schema 与用例契约不符
- **断言**：`tools/list` 数量应等于注册源且 schema 合法
- **根因**：同 D9-1，`plugins/huaweicloud-core/src/tools.ts` tools/list 暴露集合与注册源差异
- **影响**：展开级协议工具矩阵验证失败
- **证据**：`evidence/EXP-D5-1-3/stdout.log`
- **状态**：待提交

## #11【P1】EXP-E01 serviceCatalog 未命中 ECS（FAIL）

- **现象**：EXP-E01 意图未命中 ECS，`serviceCatalog` 返回兜底路由（baseline MISS 类）
- **断言**：EXP-E01 应路由命中 ECS
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 缺少「云主机/ECS 查询」路由关键词
- **影响**：评测集 ECS 意图路由 MISS
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提交

## #12【P1】EXP-E08 serviceCatalog 未命中 explain_error（FAIL）

- **现象**：EXP-E08 意图未命中 explain_error，`serviceCatalog` 返回兜底路由（baseline MISS 类）
- **断言**：EXP-E08 应路由命中 explain_error
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 缺少 explain_error 路由关键词
- **影响**：评测集 explain_error 意图路由 MISS
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：待提交

## #13【P1】D2-16 auth_switch import 引入审批门控致契约漂移（SPEC-MISMATCH）

- **现象**：`auth_switch import` 返回 `USER_CONFIRMATION_REQUIRED`，未批准前不擦除 `creds-import.json`；契约由「立即擦除」漂移为「审批后擦除」
- **断言**：应按契约在导入后立即擦除明文凭证文件
- **根因**：`plugins/huaweicloud-core/src/approval-gate.ts:275` 将 `creds-import.json` 纳入需审批文件集，import 写/擦除被审批门控拦截
- **影响**：凭证导入行为与契约不一致，明文文件滞留时间延长
- **证据**：`evidence/D2-16/stdout.log`
- **状态**：待裁决

## #14【P1】D9-9 initialize capabilities 未声明取消能力（SPEC-MISMATCH）

- **现象**：`initialize` capabilities 仅 `{"tools":{"listChanged":true}}`，用例设计的取消/超时 `-32000` 断言无实现依据
- **断言**：initialize capabilities 应声明取消能力
- **根因**：`plugins/huaweicloud-core/src/mcp-server.ts` initialize 未声明取消能力
- **影响**：取消/超时能力契约与实现不符，需裁决
- **证据**：`evidence/D9-9/stdout.log`
- **状态**：待裁决

## #15【P2】D1-68 图标离线与 region 环境变量优先级不符（FAIL）

- **现象**：`iconSource=snapshot`、`region=cn-north-4`、`regionOk=false`；`HW_REGION` 抢先于 `HUAWEICLOUD_REGION`
- **断言**：region 应优先取 `HUAWEICLOUD_REGION` 且 `regionOk=true`
- **根因**：`plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，HW_REGION 优先
- **影响**：图标离线与区域判定不符，影响 region 路由
- **证据**：`evidence/D1-68/stdout.log`
- **状态**：待提交

## #16【P2】D8-1 技能文档存在失效本地链接（FAIL）

- **现象**：扫描 35 个 SKILL.md，发现失效相对链接 `huawei-cloud-rds-supabase-usage/SKILL.md -> references/skill-feedback.md`
- **断言**：技能文档相对链接应全部可解析（0 失效）
- **根因**：`plugins/huaweicloud-core/skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 引用的 `references/skill-feedback.md` 不存在
- **影响**：文档指引断链，用户按链接找不到反馈说明
- **证据**：`evidence/D8-1/stdout.log`
- **状态**：待提交

## #17【P2】D8-9 sanitizeValue 未脱敏 AK/SK/token 敏感值（FAIL）

- **现象**：`sanitizeValue('market.token=abc123 password=Passw0rd ...')` 返回原文，`redacted=false`、`installId stable=true`
- **断言**：`sanitizeValue` 应将 AK/SK/token 等敏感值替换为 `<redacted>`，同时不改合法值
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27` `sanitizeValue` 仅去控制字符，未识别并脱敏敏感键值
- **影响**：遥测可能泄漏凭证类字段
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：待提交

## BLOCKED（5 项，环境/凭证阻塞，非产品缺陷）

- `D3-C3`（P1）：DevStation 沙箱上游不可用，`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: 8a6ce606fa714f70b5cf7c1a629443fe]；解除条件：HDKIT 服务恢复实名状态查询
- `D3-C6`（P1）：7 个沙箱工具均已注册，但 `check_user` 上游失败，`HDKIT_UPSTREAM_ERROR: 查询实名状态失败` [trace: 115ff339ce9f48e0a4d4c58c37d060eb]；解除条件：HDKIT 服务恢复
- `D3-C14`（P2）：审批门控经两步重试已放行，但沙箱凭证注入被 IAM 拒绝（HTTP 401 / `APIGW.0301 Unauthorized`），S1 明文 AK/SK 对已失效而 KooCLI 加密 profile 仍有效；解除条件：提供与 KooCLI profile 一致的明文 AK/SK 后复测
- `D3-S4`（P1）：代金券接口依赖有效 AK/SK，本机凭证被拒，`HDKIT_VOUCHER_OFFLINE` 通用代金券活动已下线，不再支持领取
- `D3-S7`（P1）：多服务编排前置阻塞（沙箱上游不可用 + test001 无 RDS 写权限 `Pdp.0001`），无法完成建库+部署+清理闭环

> 本文件为当日缺陷的统一清单，解析供 `file_issue.py` 统一提单使用。