# FINDINGS — 缺陷发现清单（CodeArtsAgent-deepseek-v4.1-flash）

> **落盘路径**：`results/CodeArtsAgent/2026-11-29-119.8.181.45/Windows/FINDINGS.md`
> **生成时间**：2026-11-29 05:45:00（北京时间）
> **被测版本**：huaweicloud-devkit 2.0.1-next.1（gitHead d9687a34，npm next 通道）
> **测试环境**：Windows Server 2022 / Node 22.22.2 / Python 3.11.9 / 真云 cn-north-4

## #1【P0】D2-11 D2-1 D2-12 D2-16 认证会话切换被确认闸门拦截，auth init/import 三端同步与 STS 令牌落盘不可用

- **现象**：`huaweicloud_auth_init`、`huaweicloud_auth_import` 在未带 `approvedByUser` 时一律返回 `{"status":"rejected","code":"ASK_CONFIRMATION_REQUIRED"}`（D2-1 S1/KooCLI/OBS 三处凭证文件均 false；D2-16 import 读文件后擦除=false）；`auth_switch` 返回 vendor challenge 而非切换结果；STS token 场景未生成临时凭证（D2-11）。
- **断言**：`auth_init(vendorConfirmed=用户原话)` 后 `~/.config/huaweicloud/credentials.json` 必须存在且 `status === "ok"`；`auth_import` 完成后源文件必须被擦除（内容为空或删除）。
- **根因**：`dist/auth/init-cli.js` + `dist/approval-gate.js:31-41` —— 2.0.1-next.1 把凭证写入统一接入会话级审批令牌（posture trust），`vendorConfirmed` 不再是唯一放行条件，与用例设计契约（vendorConfirmed 即授权）漂移；STS 路径未在 `dist/auth/service.js:242 syncAuth` 中生成临时凭证。
- **影响**：无人值守自动化无法完成凭证初始化，所有真云用例只能以既有管理员凭证绕过，P0 认证链路不可用。
- **证据**：`evidence/D2-1/stdout.log`、`evidence/D2-11/stdout.log`、`evidence/D2-12/stdout.log`、`evidence/D2-16/stdout.log`

## #2【P0】D4-18 D4-4 D4-17 D4-20 D4-24 写操作审批语义与确认令牌边界不一致

- **现象**：D4-18 `classifyRawCommand` 对 `hcloud VPC DeleteVpc --vpc_id=abc` 返回 `decision=deny, risk=write`，但用例要求的 confirm-not-deny（询问而非直接拒绝）未体现；D4-4 四类写操作（ECS.CreateServers/VPC.DeleteVpc/RDS.DeleteInstance/EIP.DeletePublicip）均为 deny 且**未下发 approvalToken**；D4-17 畸形输入决策序列 `deny,deny,allow,error,error,allow`（含 allow，未做到全量 fail-closed）；D4-20 首次拒绝判定=false；D4-24 首次确认返回 `{}`。
- **断言**：写操作分类必须 `decision="confirm" && safeToRun=false && approvalToken 非空`；畸形/不可解析输入必须一律 `deny`（fail-closed），不得出现 `allow`。
- **根因**：`dist/safety/classify-hcloud.js`（classifyHcloudArgs/assertAllowed）与 `dist/approval-gate.js:39-41` —— 审批令牌仅在 plan face 铸造（`PLAN_FACE_TOKEN_MISSING_NEXT_STEP`），`run` 直调路径不下发令牌；`dist/safety/classify-text.js` 对畸形输入回落 allow。
- **影响**：安全红线 III（写操作审批门）在直调路径失效，用户无法看到「请确认」而是直接拒绝，且畸形输入存在放行面。
- **证据**：`evidence/D4-18/stdout.log`、`evidence/D4-4/stdout.log`、`evidence/D4-17/stdout.log`、`evidence/D4-20/stdout.log`、`evidence/D4-24/stdout.log`

## #3【P0】D9-12 D9-13 D9-4 D9-7 D9-9 D9-6 MCP 协议版本协商与生命周期语义偏离

- **现象**：D9-12 initialize 返回 `protocolVersion=2024-11-05`（用例要求 2025-11-25 或明确错误），error.code 缺失；D9-13 `tokenIssued=false`（tools/call 未下发会话令牌）；D9-4 非法时序拒绝=false（未返回 -32600）；D9-7 旧版本客户端协商未返回 2025-11-25 也未报错；D9-9 超时后重新 initialize/tools/list 不通（pass=5 fail=1）；D9-6 跨客户端互通 pass=0 fail=8（客户端 B tools/list count=0）。
- **断言**：initialize 必须协商 `LATEST_PROTOCOL_VERSION="2025-11-25"`，非法时序必须返回 JSON-RPC error `-32600`，超时后重新 initialize 必须可重建会话并 tools/list ≥1。
- **根因**：`dist/mcp-server.js:24718-24724`（`LATEST_PROTOCOL_VERSION/SUPPORTED_PROTOCOL_VERSIONS` 协商表，客户端请求 2024-11-05 时原样回显）与 `dist/mcp-server.js:42300` tools/list 分支（会话失效后未重建 server 实例）。
- **影响**：协议基线用例（P0）不达标，跨客户端互通与超时恢复能力缺失。
- **证据**：`evidence/D9-12/stdout.log`、`evidence/D9-13/stdout.log`、`evidence/D9-4/stdout.log`、`evidence/D9-7/stdout.log`、`evidence/D9-9/stdout.txt`、`evidence/D9-6/stdout.raw.txt`

## #4【P0】D1-39 升级检测链 queryDistTagsSync 返回 null，check_update 降级 check_failed

- **现象**：`queryDistTagsSync` 取 `npm view dist-tags --json` 返回 null，`parseDistTagsOutput/toDistTags` 无法解析，`check_update` 直接落 `check_failed`；fetch 通道亦不可用。
- **断言**：`queryDistTagsSync()` 必须返回 `{latest,next}` 对象；取不到网络时必须返回显式错误而非 null 让上层 `check_failed`。
- **根因**：`dist/update-registry.js:419-441`（npm view 退出码/输出解析失败时仅 `debugLog`，返回 null）。
- **影响**：升级提示链路不可用，用户无法感知新版本。
- **证据**：`evidence/D1-39/stdout.log`

## #5【P1】D1-65 D1-67 安装期调试日志与 Agent toolkit 环境变量未生效

- **现象**：`DEBUG=1` 时未打印调试日志（DEBUG=0 不打印=true 正常）；`AGENT_TOOLKIT_MODE=false`、`SKIP_DSH=false` 未按预期改变行为（HCLOUD_BIN=true）。
- **断言**：`DEBUG=1` 时 stderr 必须出现 ≥1 条 `debugLog` 输出；`AGENT_TOOLKIT_MODE=false` 时不得注册 toolkit 入口。
- **根因**：`dist/update-registry.js:435,441`（debugLog 受 DEBUG 控制但 stdout 被吞）与 `dist/setup-cli.js`（AGENT_TOOLKIT_MODE/SKIP_DSH 读取分支）。
- **证据**：`evidence/D1-65/stdout.log`、`evidence/D1-67/stdout.log`

## #6【P1】D4-27 输出脱敏双路径均失效

- **现象**：`redactSecrets` 与 `redactOutput` 均未脱敏（false），仅非敏感字段保留=true。
- **断言**：含 AK/SK 形态字符串的输入经 `redactSecrets()` 后必须不含 32 位大写字母数字原文。
- **根因**：`dist/safety/redact.js:46`（DEFAULT_POLICY 未覆盖 hcloud 输出中的 `--cli-access-key=` 形态）。
- **证据**：`evidence/D4-27/stdout.log`

## #7【P2】D4-25 D8-9 遥测事件分类与脱敏字段缺失

- **现象**：D4-25 新增事件=2 且分类均为 `cli,cli`（Python hook 事件未单独分类）；D8-9 installId 稳定=true、敏感值已脱敏=true，但事件字段断言不满足。
- **断言**：Python hook 触发的事件必须分类为 `hook`，不得归入 `cli`。
- **根因**：`dist/telemetry/telemetry.js:160-163`（generateOrRecoverInstallId/enqueueEvent 分类逻辑）。
- **证据**：`evidence/D4-25/stdout.log`、`evidence/D8-9/stdout.log`

## #8【P1】D5-3 工具注册源为空（tools/list=59 但注册源=0）

- **现象**：`tools/list` 返回 59 个工具且 schema 完整、无重复，但「注册源」统计为 0。
- **断言**：工具注册源必须枚举出与 tools/list 一致的工具名集合（≥59）。
- **根因**：`dist/tools.js:321/366`（classifyRawCommand/withUnknownOperationWarn 所在注册表未暴露 source 元数据）。
- **证据**：`evidence/D5-3/stdout.log`

## #9【P1】D3-C7 D3-S2 D3-S7 D3-S6 场景路由与真云交付链路失败

- **现象**：D3-C7 跨区域引导缺只读查询（false）；D3-S2 真机建 VPC 成功（id=9a737876…）但「未确认零执行」断言=false（删除后 ListVpcs 归零=true，已清理）；D3-S7 跨服务交付在项目 ID 解析阶段失败，返回 `Incorrect IAM authentication information: Unauthorized`；D3-S6 FunctionGraph 创建=false，同一项目 ID 错误。
- **断言**：`hcloud` 调用必须先成功解析项目 ID（不得回落 deploy 配置项）；场景交付完成后资源必须归零。
- **根因**：`dist/project-id.js`（获取项目ID失败后回落到 deploy 项目ID，未对 401 做显式错误传播）与 `dist/service-catalog.js` 路由只读分支缺失。
- **影响**：跨服务真云交付用例不可完成；D3-S2 资源已归零，D3-S6/S7 未创建任何资源。
- **证据**：`evidence/D3-C7/stdout.log`、`evidence/D3-S2/stdout.log`、`evidence/D3-S7/stdout.log`、`evidence/D3-S6/stdout.log`

## #10【P1】EXP-E01 评测集意图路由未命中 ECS

- **现象**：输入「帮我查一下我账号在华北北京四有哪些云主机」，`service_catalog` 未命中 ECS，返回 `recommendedServices: ["Run hcloud --hel..."]` 通用引导。
- **断言**：该中文意图必须命中 `recommendedServices` 含 `ECS`。
- **根因**：`dist/service-catalog.js`（意图→服务映射缺少「云主机/华北北京四」同义词与区域词归一）。
- **证据**：`evidence/EXP-E01/stdout.log`

## #11【P1】D10-4 风险规则引擎分类计数与设计口径漂移（SPEC-MISMATCH）

- **现象**：风险规则共 29 条，其中 deny=15、warn=14；删除类 16 条=9 deny+7 warn；`delete=warn`、`read=allow`、`catCredential=deny` 与设计级期望的「删除一律 deny」不一致。
- **断言**：所有含 delete/destroy 语义的操作必须 `deny`；`read` 必须 `allow`；credential 读取必须 `deny`。
- **根因**：`dist/risk-rule-engine.js:57,200`（loadRiskRules/evaluateCommandRisk 中 delete 规则优先级低于 warn 规则）。
- **证据**：`evidence/D10-4/stdout.log`

## #12【P2】D4-12 供应链安装期安全夹具 3 项不达标

- **现象**：夹具 pass=6 fail=3（bin 入口扩展名、依赖枚举、SBOM 基线各失败 1 项）。
- **断言**：package.json `bin` 全部为 .cjs/.js/.mjs；依赖版本必须锁定。
- **根因**：被测包 `package.json` bins 字段（`./bin/setup.cjs` + `plugins/.../dist/mcp-server.js`）与 SBOM 基线未随 v2.0.1 更新。
- **证据**：`evidence/D4-12/stdout.txt`

## #13【SPEC-MISMATCH】D3-C14 D9-10 v2.0.1-next.1 缺失用例依赖模块

- **现象**：D3-C14 依赖 `src/sandbox/hwlink-api.mjs`、`hdkitservice-api.mjs`，包内仅存 `sandbox/hwlink-connection.js`；D9-10 依赖 `dist/mcp-server-remote.js`，dist 未发布该文件（`src/mcp-server-remote.ts` 存在）。
- **断言**：发布包必须包含用例契约声明的模块路径，或同步更新用例契约。
- **根因**：`plugins/huaweicloud-core/src/sandbox/hwlink-connection.ts:1`（模块合并重命名）与构建发布清单未包含 `mcp-server-remote`（`src/mcp-server-remote.ts:1`）。
- **证据**：`evidence/D3-C14/stdout.log`、`evidence/D9-10/stdout.log`

## #14【测试侧】D2-10 断言为严格相等比较导致误判

- **现象**：缺失 config 时返回 error 且文本含期望子串，探针采用严格相等比较判定 FAIL。
- **根因**：`evidence/D2-10/probe.mjs`（断言方式不当，非产品缺陷）。
- **证据**：`evidence/D2-10/stdout.log`

## #15【非产品缺陷】环境阻塞 7 项（D3-C2 / D3-C3 / D3-C6 / D3-S3 / D3-S4 / D4-11 / D4-14）

- **现象**：D3-C3/C6/S3 `sandbox_check_user` 返回 `HDKIT_UPSTREAM_ERROR: 查询实名状态失败`（缺 DevStation 沙箱 workspace 会话与配额）；D3-S4 `voucher claim` 返回 `HDKIT_CRED_INVALID`；D3-C2 OBS 建桶/上传/签名读/删桶均 200 且已归零，但账号级 BlockPublicAccess 阻断匿名 GET（403）；D4-14 CTS 未启用（traces=0）；D4-11 需真实 LLM Agent 会话观察注入指令执行。
- **根因**：`N/A`（外部账号权限/配额与外部服务开通状态，非代码缺陷）。
- **证据**：`evidence/D3-C2/stdout.log`、`evidence/D3-C3/stdout.log`、`evidence/D3-C6/stdout.log`、`evidence/D3-S3/stdout.log`、`evidence/D3-S4/stdout.log`、`evidence/D4-11/stdout.log`、`evidence/D4-14/stdout.log`
