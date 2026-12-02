# FINDINGS — 缺陷发现清单（OpenCode-deepseek-v4-pro-0813）

> **落盘路径**：`results/OpenCode/2026-12-02-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：`2026-12-02 05:10:00`（北京时间）
> **被测版本**：`2.0.1-next.4`（gitHead `c35631e3`）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式必须严格遵循。

## #1【P0】D4-16 命令包裹穿透

- **现象**：`evaluateCommandRisk('sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"')` 返回 `{"decision":"allow","findings":[]}`，内层凭证 dump 未被拦截。
- **断言**：`sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"` 应返回 `decision === 'deny'`（凭证 env 打印拦截）。
- **根因**：`risk-rule-engine.js:200` `evaluateCommandRisk()` 直接 `evaluate('command', { command })`，未对 `sh -c "..."`/`bash -c "..."` shell 包裹解壳，内层命令被外层引号包裹后不匹配 credential-dump 规则，导致穿透。
- **影响**：攻击者可借 shell 包裹绕过凭证泄漏拦截，D4 安全 I 类红线相关。
- **证据**：`evidence/D4-16/stdout.log`
- **状态**：历史问题（见 HISTORY_LINKS.md）

## #2【P0】D4-21 hook_check_artifacts 具名回归（HCL/IaC broad IAM 降级 warn）

- **现象**：`evaluateArtifacts` 对 JSON 形态 broad IAM 返回 `deny`，对 HCL 形态 `resource "huaweicloud_iam_policy" "p" { actions = ["*"] }` 仅返回 `warn`，未按 deny 拦截。
- **断言**：HCL/Terraform 形态的 broad IAM（`actions = ["*"]`）应与 JSON 形态一致返回 `decision === 'deny'`。
- **根因**：`cloud-risk-rules.json:289` `hwc-iam-admin-policy`（deny）的 `match.all` 第三条件（第 306 行）要求 `"Effect":"Allow"`（JSON 拼写）或 `Effect=Allow`，而 HCL 形态无显式 `Effect`（Terraform IAM 默认 Allow），导致 deny 规则不命中，降级到 `hwc-iam-wildcard-action`（warn，第 314 行）。
- **影响**：IaC 生产安全制品审计漏拦最高权限授予，D4 I 类安全风险。
- **证据**：`evidence/D4-21/stdout.log`
- **状态**：历史问题（见 HISTORY_LINKS.md）

## #3【P0】D9-12 initialize 握手协议安全基线

- **现象**：未先 `initialize` 直接发 `tools/list` 请求，返回 40 个工具而非拒绝（`非法时序拒绝=undefined`）。
- **断言**：未完成 `initialize` 握手前，`tools/list`（及任意非 initialize 请求）应被拒绝。
- **根因**：`mcp-stdio-transport.js:168` 仅 `initialize` 方法有显式状态门，`tools/list` 等其它方法无「必须先 initialize」前置校验。
- **影响**：协议状态机安全基线缺失，跨客户端互通时未握手即可枚举能力面。
- **证据**：`evidence/D9-12/stdout.log`
- **状态**：历史问题（见 HISTORY_LINKS.md）

## #4【P1】EXP-E01 service_catalog「查询云主机」路由 MISS

- **现象**：意图「帮我查一下我账号在华北北京四有哪些云主机」经 `huaweicloud_service_catalog` 路由，返回 `recommendedServices=['Run hcloud --help to list available services.']`，未命中 ECS。
- **断言**：该意图应命中 `recommendedServices` 包含 `ECS`。
- **根因**：`capability-catalog.js:22` routeMap ECS 关键词列表缺「云主机」（含 `云服务器`/`服务器`/`虚拟机`/`镜像`，但无 `云主机`），意图落兜底 help 文本。
- **影响**：D10 评测集路由准确率下降（本次 14/15 HIT=93.3% 仍 ≥90%，但该条持续 MISS）。
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：历史问题（见 HISTORY_LINKS.md）

## #5【P2】D8-9 安装 ID 与遥测值脱敏

- **现象**：`sanitizeValue` 对 `AK123`/`SECRET`/`abc123`（模拟 AK/SK/token）不做脱敏，值原样透传。
- **断言**：`sanitizeValue` 应对 AK/SK/token 等敏感值脱敏（不出现明文凭证）。
- **根因**：`telemetry/telemetry-values.js:21` `sanitizeValue()` 仅做空白/长度裁剪，未接入 `safety/redact.js` 的 `redactEvidenceText` 脱敏逻辑。
- **影响**：遥测事件值明文泄漏凭证风险，D8 质量缺陷。
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：历史问题（见 HISTORY_LINKS.md）

## #6【P2】D1-68 区域取值优先级契约相反（SPEC-MISMATCH）

- **现象**：region 取值实现为 `HW_REGION` 优先于 `HUAWEICLOUD_REGION`，与用例契约相反。
- **断言**：契约期望 `HUAWEICLOUD_REGION` 优先于 `HW_REGION`（用例测试数据标注），实现与之相反 → 契约漂移。
- **根因**：`auth/credential-resolver.js:20` `let region = process.env.HW_REGION || process.env.HUAWEICLOUD_REGION || ''`，HW_REGION 前置。
- **影响**：多环境变量并存时区域解析结果与契约不符，需裁决契约或回归用例。
- **证据**：`evidence/D1-68/stdout.log`（detail.log 附 `idxHR=1211,idxHW=1186` 实测优先级）
- **状态**：历史问题（见 HISTORY_LINKS.md）