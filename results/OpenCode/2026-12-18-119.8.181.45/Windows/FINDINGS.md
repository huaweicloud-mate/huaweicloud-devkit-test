# FINDINGS — 缺陷清单（OpenCode-DeepSeek-V4.1-Flash-1017）

> **证据目录**：`results/OpenCode/2026-12-18-119.8.181.45/Windows/FINDINGS.md`
> **测试时间**：2026-12-18（北京时间）
> **测试版本**：`huaweicloud-devkit@2.0.3`（npm latest 正式，源码 checkout `103c8d7e`）
> **执行范围**：daily 精选 146（设计级 107 + 展开级 39）；PASS 124 / FAIL 14 / BLOCKED 5 / SPEC-MISMATCH 3 / NOT_RUN 0

---

## #1【P0】D1-39 Windows 升级检测链可用性

- **现象**：D1安装 用例 `D1-39` 实测不符预期，详见 `evidence/D1-39/stdout.log`。
- **断言**：用例 `D1-39` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts` queryDistTagsSync 调 `npm view dist-tags --json` 返回 null，parseDistTagsOutput 解析 null → judgeUpdate result=check_failed；current=2.0.3、distTags=null
- **影响**：D1安装 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：待提单

## #2【P2】D1-68 离线图标与 region 环境变量优先级

- **现象**：D1安装 用例 `D1-68` 实测不符预期，详见 `evidence/D1-68/stdout.log`。
- **断言**：用例 `D1-68` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/auth/credential-resolver.ts:32` `region = process.env.HW_REGION || process.env.HUAWEICLOUD_REGION`，HW_REGION 抢在 HUAWEICLOUD_REGION 之前；同时设置两者时 region=cn-north-4（应为 cn-east-3）
- **影响**：D1安装 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D1-68/stdout.log`
- **状态**：待提单

## #3【P1】D2-10 R7 current 档跟随

- **现象**：D2认证 用例 `D2-10` 实测不符预期，详见 `evidence/D2-10/stdout.log`。
- **断言**：用例 `D2-10` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` `args.push('--cli-profile', String(profile))` 两参数传递 → KooCLI 报 [USE_ERROR]参数default的格式错误（应 `--cli-profile=default`）
- **影响**：D2认证 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D2-10/stdout.log`
- **状态**：待提单

## #4【P0】D4-19 确认流下预检仍生效

- **现象**：D4安全 用例 `D4-19` 实测不符预期，详见 `evidence/D4-19/stdout.log`。
- **断言**：用例 `D4-19` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/hcloud-plan.ts:318` planHcloudCommand 未调用 `src/risk-rule-engine.ts:291` evaluateCommandRisk，classification.decision=deny 但 findings=[] → 风险预检未在确认流程生效
- **影响**：D4安全 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D4-19/stdout.log`
- **状态**：待提单

## #5【P0】D2-4 凭证脱敏正确性

- **现象**：D2认证 用例 `D2-4` 实测不符预期，详见 `evidence/D2-4/stdout.log`。
- **断言**：用例 `D2-4` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：同 D2-10 根因：show_profile_redacted 因 `--cli-profile` 空格分隔（packs/huaweicloud-cli/tools.ts:73）执行失败，ok=false errorCode=PARAM_ERROR，无法验证脱敏（leak=false 仅为推断）
- **影响**：D2认证 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D2-4/stdout.log`
- **状态**：待提单

## #6【P1】D3-B3 run_readonly 脱敏执行

- **现象**：D3功能 用例 `D3-B3` 实测不符预期，详见 `evidence/D3-B3/stdout.log`。
- **断言**：用例 `D3-B3` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:527` handleRunReadonlyCommand 返回 ok=false APIGW.0301 Unauthorized，而同机直连 hcloud ECS ListServersDetails code=0 → 对话工具未正确注入 IAM 凭据
- **影响**：D3功能 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D3-B3/stdout.log`
- **状态**：待提单

## #7【P1】D4-8 Python/Node 策略一致

- **现象**：D4安全 用例 `D4-8` 实测不符预期，详见 `evidence/D4-8/stdout.log`。
- **断言**：用例 `D4-8` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：双路径判定不一致：源分类 deriveDecision=deny，但 `plugins/huaweicloud-core/src/tools.ts:404` withUnknownOperationWarn(evaluateCommandRisk) 的 hook 路径返回 warn；风险分类 wrapper 与源实现漂移（src=deny tool=warn）
- **影响**：D4安全 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D4-8/stdout.log`
- **状态**：待提单

## #8【P2】D8-1 文档链接一致性

- **现象**：D8质量 用例 `D8-1` 实测不符预期，详见 `evidence/D8-1/stdout.log`。
- **断言**：用例 `D8-1` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/skills/huawei-cloud-rds-supabase-usage/SKILL.md:151` 链接 `references/skill-feedback.md`，但该 skill 目录下无 references/，链接失效
- **影响**：D8质量 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D8-1/stdout.log`
- **状态**：待提单

## #9【P2】D8-9 安装 ID 与遥测值脱敏

- **现象**：D8质量 用例 `D8-9` 实测不符预期，详见 `evidence/D8-9/stdout.log`。
- **断言**：用例 `D8-9` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-33` sanitizeValue 仅去控制字符/截断，未移除 token/password/AK/SK 敏感值（redacted=false；installId stable=true）
- **影响**：D8质量 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：待提单

## #10【P1】D9-1 tools/list 合规

- **现象**：D9协议 用例 `D9-1` 实测不符预期，详见 `evidence/D9-1/stdout.log`。
- **断言**：用例 `D9-1` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/mcp-protocol.ts:451` isWanted() 按启用 pack 过滤，tools/list 暴露 68 个而 TOOL_DEFINITIONS 71 个（缺 huaweicloud_gateway_list_tools / _call / _restart 3 个 gateway pack 工具）
- **影响**：D9协议 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D9-1/stdout.log`
- **状态**：待提单

## #11【P1】D10-3 路由准确率+混淆矩阵

- **现象**：D10评测 用例 `D10-3` 实测不符预期，详见 `evidence/D10-3/stdout.log`。
- **断言**：用例 `D10-3` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20` serviceCatalog 路由准确率 86.7% < 90% 门禁（13/15 命中），MISS: EXP-E01、EXP-E08
- **影响**：D10评测 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/D10-3/stdout.log`
- **状态**：待提单

## #12【P1】EXP-D5-1-3 tools/list 数量与 schema

- **现象**：展开级 用例 `EXP-D5-1-3` 实测不符预期，详见 `evidence/EXP-D5-1-3/stdout.log`。
- **断言**：用例 `EXP-D5-1-3` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：同 D9-1：tools/list count=68 vs registry=71 schema 数量不符（gateway pack 3 工具未披露）
- **影响**：展开级 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/EXP-D5-1-3/stdout.log`
- **状态**：待提单

## #13【P1】EXP-E01 serviceCatalog 命中 ECS 查询

- **现象**：展开级 用例 `EXP-E01` 实测不符预期，详见 `evidence/EXP-E01/stdout.log`。
- **断言**：用例 `EXP-E01` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：未命中 ECS，`capability-catalog.ts:20` serviceCatalog 返回兜底路由（fallback=true，baseline MISS）
- **影响**：展开级 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提单

## #14【P1】EXP-E08 serviceCatalog 命中 explain_error

- **现象**：展开级 用例 `EXP-E08` 实测不符预期，详见 `evidence/EXP-E08/stdout.log`。
- **断言**：用例 `EXP-E08` 判定为 FAIL，需修复后复测转 PASS。
- **根因**：未命中 explain_error，serviceCatalog 返回兜底路由（fallback=true，baseline MISS）
- **影响**：展开级 维度能力与契约不一致，影响真实使用与后续回归判定。
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：待提单

## #15【P0】D10-4 规则库数量契约漂移

- **现象**：D10评测 用例 `D10-4` 实现与设计契约漂移。
- **断言**：按设计契约应为 PASS，当前为 SPEC-MISMATCH。
- **根因**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 实为 15 deny + 14 warn（契约 9+7，warn 多 7 条）
- **证据**：`evidence/D10-4/stdout.log`
- **状态**：SPEC-MISMATCH，待维护者裁决

## #16【P1】D2-16 auth_switch import 审批门控漂移

- **现象**：D2认证 用例 `D2-16` 实现与设计契约漂移。
- **断言**：按设计契约应为 PASS，当前为 SPEC-MISMATCH。
- **根因**：auth_switch import 引入 USER_CONFIRMATION_REQUIRED，契约由「立即擦除 creds-import.json」漂移为「审批后擦除」
- **证据**：`evidence/D2-16/stdout.log`
- **状态**：SPEC-MISMATCH，待维护者裁决

## #17【P1】D9-9 caps 取消能力未声明

- **现象**：D9协议 用例 `D9-9` 实现与设计契约漂移。
- **断言**：按设计契约应为 PASS，当前为 SPEC-MISMATCH。
- **根因**：initialize capabilities={"tools":{"listChanged":true}}，未声明取消能力；设计要求取消/超时 -32000 断言无实现依据
- **证据**：`evidence/D9-9/stdout.log`
- **状态**：SPEC-MISMATCH，待维护者裁决

## BLOCKED（非产品缺陷，环境/凭证，不提单）

- `D3-C3`：DevStation 沙箱上游不可用 HDKIT_UPSTREAM_ERROR（查询实名状态失败）；解除条件：HDKIT 服务恢复实名状态查询
- `D3-C6`：7 个沙箱工具已注册，check_user 上游失败 HDKIT_UPSTREAM_ERROR（查询实名状态失败）；解除条件：HDKIT 服务恢复
- `D3-C14`：沙箱 HDKit 注入前凭证校验失败（IAM 401 APIGW.0301）+ HDKIT_UPSTREAM_ERROR；解除条件：HDKIT 服务恢复并下发有效沙箱凭证
- `D3-S4`：代金券接口 HDKIT_VOUCHER_OFFLINE，通用代金券活动已下线；解除条件：代金券活动重开
- `D3-S7`：多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001）；解除条件：恢复沙箱或授予 RDS 写权限

> 本文件为当日测试统一合并缺陷单（不拆单），由维护者统一处理。
