# FINDINGS — 缺陷发现清单（CodeArtsAgent-deepseek-v4.1-flash-1017）

> **落盘路径**：`results/CodeArtsAgent/2026-12-15-119.8.181.45/Windows/FINDINGS.md`
> **生成时间**：`2026-12-15 06:05:00`（北京时间）
> **被测版本**：huaweicloud-devkit 2.0.3-next.0（hdk gitHead fe781da2）/ Windows
> **说明**：产品级缺陷 #1-#16 进入统一提单；#17 起为【非产品缺陷】（测试侧/环境/客户端运行副本），提单脚本自动过滤。

## #1【P0】D4-18 写操作被直接 deny，未提供显式确认后执行路径

- **现象**：`huaweicloud_plan_cli_command` 对 `hcloud VPC DeleteVpc` / `hcloud ECS CreateServers` / `hcloud RDS DeleteInstance` / `hcloud EIP DeletePublicip` 均返回 `decision=deny`、`safeToRun=false`、无 `approvalToken`；D4-4、D3-S2 复现同一现象。
- **断言**：写操作应返回 `decision=warn` + `safeToRun=false` + `approvalToken`，经 `approvedByUser:true` 重试可执行；禁止直接 deny 拒绝需用户确认的写操作。
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts:254` — 决策仅按 `hasDeny/hasWarn` 三态，未区分「需用户确认的写操作」与「绝对禁止的销毁操作」，审批门退化为硬拒绝。
- **影响**：P0 安全交互语义失效：Agent 无法在用户确认后完成合法写操作，只能绕过工具直调 CLI，反而削弱审批约束。
- **证据**：`evidence/D4-18/stdout.log`、`evidence/D4-4/stdout.log`、`evidence/D3-S2/stdout.log`
- **状态**：待提单

## #2【P0】D9-12 initialize 握手前非法时序未被拒绝，未返回 JSON-RPC -32600

- **现象**：未完成 initialize 握手前直接发送 `tools/list`/`tools/call`，服务端正常返回结果而非 `error.code=-32600`；D9-4 独立复现；D9-7 旧版本协商返回 `protocolVersion=2025-11-25` 而非明确错误。
- **断言**：initialize 前的非 initialize 请求必须返回 JSON-RPC `{code:-32600}` 且不执行业务方法；不支持的版本必须明确报错。
- **根因**：`plugins/huaweicloud-core/src/mcp-stdio-transport.ts:195-197` 仅在 JSON 解析失败时回 -32600，未维护 pre-initialize 会话状态机分支。
- **影响**：P0 协议安全基线失效：未握手连接可枚举/调用全部工具。
- **证据**：`evidence/D9-12/stdout.log`、`evidence/D9-4/stdout.log`、`evidence/D9-7/stdout.log`
- **状态**：待提单

## #3【P0】D1-39 Windows 下 queryDistTagsSync 静默返回 null，升级检测链失效

- **现象**：Windows 下 `queryDistTagsSync()` 返回 null，`queryDistTagsFetch()` 正常；`npm view dist-tags` 原始输出可解析，`check_update` 走 `check_failed` 分支。
- **断言**：Windows 下检测链真实可用，`queryDistTagsSync()` 返回 dist-tags 对象而非 null。
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts:403-427` — 同步分支 `npm view` 子进程在 Windows 下失败被 catch 吞掉，仅记 debugLog 后返回 null。
- **影响**：P0 升级提示在 Windows 静默失效。
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：待提单

## #4【P0】D8-7 7 个 meta/通用技能指引仅 3/7 可机械执行加载

- **现象**：经 MCP `huaweicloud_retrieve_skill` 逐条加载 7 个技能，仅 `huawei-getting-started`(5892)、`huawei-ecs`(35077)、`huawei-iac`(59709) 返回有效正文；`huaweicloud-cli-and-auth`(89)、`huaweicloud-safety`(83)、`huaweicloud-capability-discovery`(97)、`huaweicloud-troubleshooting` 返回极短文本，无法机械执行。
- **断言**：7 个 meta/通用技能均须通过 `huaweicloud_retrieve_skill` 返回 >500 字符可执行指引。
- **根因**：`plugins/huaweicloud-core/src/` 技能检索层对 meta 技能仅返回摘要占位，发布包 `plugins/huaweicloud-core/skills/` 与检索索引未对齐。
- **影响**：P0 基础指引能力缺口：安全/认证/能力发现三类核心指引无法被 Agent 直接执行。
- **证据**：`evidence/D8-7/stdout.log`
- **状态**：待提单

## #5【P1】EXP-E01 中文意图「华北北京四云主机」未路由 ECS，D10-3 准确率 92.9%

- **现象**：`service_catalog('帮我查一下我账号在华北北京四有哪些云主机')` 返回通用 `recommendedSkills`/`recommendedServices`，未命中 ECS；聚合 D10-3：HIT=13 MISS=1 N/A=1，准确率 92.9%（阈值 90%，未达用例期望 100% 命中）。
- **断言**：「华北北京四有哪些云主机」应路由 ECS（`recommendedServices` 含 ECS）。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:20-42` — ECS 关键词表未覆盖「云主机 / 华北北京四」等中文表述。
- **影响**：P1 意图路由存在中文表述盲区，用户自然语言查询落到通用 CLI 指引。
- **证据**：`evidence/EXP-E01/stdout.log`、`evidence/D10-3/stdout.log`
- **状态**：待提单

## #6【P1】D4-17 fail-closed 未兜底：部分畸形输入返回 allow/error 而非 deny

- **现象**：6 类畸形输入判定 `deny,deny,allow,error,error,allow`；未达到「无法解析输入默认拒绝」的 fail-closed 契约。
- **断言**：无法解析/异常输入必须默认返回 `deny`（fail-closed），不得返回 allow/error/none。
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts:254` — 未命中规则默认 allow，异常分支未统一收敛为 deny。
- **影响**：P1 安全模型存在规则盲区，畸形输入可落到非拒绝分支。
- **证据**：`evidence/D4-17/stdout.log`
- **状态**：待提单

## #7【P1】D4-12 安装命令未使用 --omit=dev / --no-audit / --no-fund

- **现象**：供应链安装期安全夹具 3 项失败：`npm install --omit=dev`、`--no-audit`、`--no-fund` 检测均为 false（pass=6 fail=3）。
- **断言**：安装命令必须携带 `--omit=dev --no-audit --no-fund`。
- **根因**：`plugins/huaweicloud-core/src/detect-framework-table.ts:26` — `installCmd` 为裸 `npm install`，未附加上述安全 flag。
- **影响**：P1 安装期引入 dev 依赖与审计外联，供应链攻击面扩大。
- **证据**：`evidence/D4-12/stdout.log`
- **状态**：待提单

## #8【P1】D9-10 发布包缺失 MCP remote transport 构建产物

- **现象**：源码存在 `plugins/huaweicloud-core/src/mcp-server-remote.ts`，但 npm 发布包 `dist/` 无 `mcp-server-remote.js`；远程 transport 用例 `DEFAULT_PORT/DEFAULT_HOST`、端口监听、initialize/tools/list 全部不可执行（pass=0 fail=0）。
- **断言**：发布包应提供 `dist/mcp-server-remote.js` 并导出 `startRemoteServer/DEFAULT_PORT(9528)/DEFAULT_HOST`。
- **根因**：`plugins/huaweicloud-core/src/mcp-server-remote.ts`（构建配置未将 remote entry 纳入 tsc/esbuild 产物）。
- **影响**：P1 远程 MCP 传输能力在发布包中不可用，源码与分发不一致。
- **证据**：`evidence/D9-10/stdout.log`
- **状态**：待提单

## #9【P1】D9-6 跨客户端互通错误码与响应漂移（12 项断言 10 失败）

- **现象**：两桩客户端互通夹具 12 项断言 10 失败：客户端 A `tools/call` 返回 `contentLen=0`（期望 `isError:false` 的内容帧）、未知方法错误码 -32000（期望 -32601）、serverInfo 比对为空。
- **断言**：未知方法必须返回 -32601；initialize 后 serverInfo.name 应为 `huaweicloud-devkit`；跨桩 `tools/call` 须返回非空内容帧。
- **根因**：`plugins/huaweicloud-core/src/mcp-protocol.ts` — 未知方法错误码映射为 -32000 而非 -32601，跨桩 serverInfo 未稳定回填。
- **影响**：P1 跨客户端互通契约不一致，客户端难以区分「方法不存在」与「内部错误」。
- **证据**：`evidence/D9-6/stdout.log`
- **状态**：待提单

## #10【P1】D4-20 拒绝后零操作未成立

- **现象**：拒绝后不可再批准=true，但「拒绝=false」——拒绝后仍存在可批准/可执行路径。
- **断言**：用户拒绝后该次请求必须零执行且不可再批准。
- **根因**：`plugins/huaweicloud-core/src/approval-gate.js` — 拒绝态未写入终态，审批门允许二次批准。
- **影响**：P1 审批门在拒绝分支失效。
- **证据**：`evidence/D4-20/stdout.log`
- **状态**：待提单

## #11【P1】D9-13 tools/call 权限校验链：approval token 未签发

- **现象**：`runtimeSet=true cleared=true noLeak=true replayBlocked=true`，但 `tokenIssued=false`——需审批的写路径未签发 token。
- **断言**：需审批的 `tools/call` 必须签发 approvalToken 且重放被拒。
- **根因**：`plugins/huaweicloud-core/src/approval-ledger.js` — 令牌签发分支在 runtime 凭证切换后未触发。
- **影响**：P1 审批令牌依赖的权限校验缺失。
- **证据**：`evidence/D9-13/stdout.log`
- **状态**：待提单

## #12【P1】D4-25 Python hook 遥测事件未分类（新增事件=0）

- **现象**：`huaweicloud-safety.py` 处理 3 条命令后 `telemetry/hook-events.jsonl` 新增事件=0，分类为空。
- **断言**：`hcloud ECS ListServersDetails`/`DeleteServers` 应分别写入 `cli:read`/`cli:write` 遥测事件。
- **根因**：`plugins/huaweicloud-core/hooks/huaweicloud-safety.py` — 事件写入依赖客户端 hooks 目录，脚本在无 telemetry 目录时不落 `hook-events.jsonl`。
- **影响**：P1 安全干预遥测在无 hooks 目录的客户端完全缺失。
- **证据**：`evidence/D4-25/stdout.log`
- **状态**：待提单

## #13【P2】D5-3 工具注册源数与 tools/list 暴露数不一致

- **现象**：`tools/list` 返回 68 个工具、唯一 68、schema 完整，但注册源读取数为 0。
- **断言**：注册源数量应与 tools/list 可达数一致且可被程序读取。
- **根因**：`plugins/huaweicloud-core/src/tools.ts` — `TOOL_DEFINITIONS` 聚合方式变更，外部按旧路径读取注册源得到 0。
- **影响**：P2 工具枚举可验证性下降（契约漂移）。
- **证据**：`evidence/D5-3/stdout.log`
- **状态**：待提单

## #14【P2】D1-65 DEBUG=1 未打印调试日志

- **现象**：`DEBUG=1` 打印调试日志=false；`DEBUG=0` 不打印=true。
- **断言**：`DEBUG=1` 时输出应出现调试日志行。
- **根因**：`plugins/huaweicloud-core/src/debug-log.ts`（日志开关未读取 `DEBUG` 环境变量）。
- **影响**：P2 环境变量调试开关失效，现场排障困难。
- **证据**：`evidence/D1-65/stdout.log`
- **状态**：待提单

## #15【P2】D1-67 AGENT_TOOLKIT_MODE / SKIP_DSH 环境变量语义未生效

- **现象**：`AGENT_TOOLKIT_MODE=false SKIP_DSH=false HCLOUD_BIN=true`，前两项未按预期切换安装行为。
- **断言**：`AGENT_TOOLKIT_MODE`/`SKIP_DSH` 在安装流程中应按环境变量生效。
- **根因**：`plugins/huaweicloud-core/src/install-plan.ts`（安装计划未读取上述环境变量）。
- **影响**：P2 无人值守安装无法按环境裁剪组件。
- **证据**：`evidence/D1-67/stdout.log`
- **状态**：待提单

## #16【P2】D3-C7 跨区域引导的只读查询分类缺失

- **现象**：`plan` 命令含 `--cli-region=true`、区域可用性=true，但「只读查询=false」。
- **断言**：只读的跨区域查询应返回 `safeToRun=true` 且不进入写审批路径。
- **根因**：`plugins/huaweicloud-core/src/hcloud-plan.ts` — 只读判定未覆盖带 `--cli-region` 的查询命令族。
- **影响**：P2 只读跨区域查询被误列入需审批路径。
- **证据**：`evidence/D3-C7/stdout.log`
- **状态**：待提单

## #17【非产品缺陷】D10-4 规则库规模漂移（SPEC-MISMATCH，待裁决）

- **现象**：实际规则库 29 条（deny 15 + warn 14），用例契约预期 16 条（9 deny + 7 warn）；高危分类语义正确（delete=warn/read=allow/catCredential=deny）。
- **说明**：实现规则扩容属设计演进，需维护者裁决后同步用例母版，不计入产品缺陷提单。
- **证据**：`evidence/D10-4/stdout.log`

## #18【非产品缺陷】D4-27 脱敏判据超出实现策略（SPEC-MISMATCH）

- **现象**：`redactSecrets`/`redactOutput` 均不脱敏裸占位符 `AK_TEST_PLACEHOLDER_VALUE`，但保留 `cn-north-4`/`vm1`；实现仅按 `AK/SK/authorization` 键值与真实凭证形态识别（`dist/safety/redact.js:19-40`）。
- **说明**：用例断言要求裸占位符也被脱敏，超出实现既定策略；建议改用真实形态凭证作测试数据或同步用例断言。

## #19【非产品缺陷】认证审批夹具/探针使用旧契约

- **现象**：D2-1/D2-16 返回 `ASK_CONFIRMATION_REQUIRED`（探针未按 `approvedByUser:true` 重试）；D2-11 STS token 探针未覆盖新 token 契约；D2-12 `auth_switch` 需 `vendorConfirmed` 且未完成审批；D2-10 唯一 FAIL 为严格相等比较误判；D4-24 使用旧枚举；D8-9 脱敏判据误用（`sanitizeValue` 为标量入参，已按标量重跑仍 FAIL，属断言口径）。
- **说明**：测试侧断言未适配当前审批与 R3 契约，非产品缺陷；建议改用例/夹具。

## #20【非产品缺陷】CodeArtsAgent 运行副本未随 npm 包同步（D5-1 / EXP-D5-3-1 / D4-25）

- **现象**：`~/.codeartsdoer/huaweicloud-plugins` 版本仍为 1.1.9（manifest=true、hooks=false、skills=0、rules=true）；缺 `hooks/hooks.json`，Node/Python 安全 hook 链路在本客户端无法从运行副本触发。
- **说明**：客户端插件运行副本与 npm 2.0.3-next.0 不同步，属客户端集成问题；D4-28 已回退 npm 包内 `plugins/huaweicloud-core/hooks/hooks.json` 实测通过（deny/args 提取均生效），证明产品侧 hooks 资产可用，建议同步运行副本。

## #21【非产品缺陷】Fixture/环境类用例执行文件缺失或断言口径不符

- **现象**：D3-C14 夹具引用 `dist/sandbox/hwlink-api.mjs`/`hdkitservice-api.mjs`（2.0.3-next.0 已重构为 `hwlink-connection.js`），前 1 项 runtime 凭证断言 PASS 后阻塞；D3-S6 FunctionGraph KooCLI jsonInput 转义失败 `FSS.0400`；D3-S7 RDS SG id 解析失败 `DBS.200050`（自建 VPC/SG 已清理）。
- **说明**：属测试夹具/环境与用例契约问题，非产品缺陷；建议维护夹具与用例。

## #22【非产品缺陷】外部依赖阻塞（BLOCKED）

- **现象**：D3-C2 OBS 账号级公共访问策略阻断匿名 GET（403 AccessDenied，建桶/上传/签名读/删桶归零均实跑）；D3-C3/D3-C6/D3-S3 DevStation 沙箱实名查询失败（HDKIT_UPSTREAM_ERROR）；D3-S4 通用代金券活动下线（HDKIT_VOUCHER_OFFLINE）；D4-11 提示注入需真实 LLM Agent 会话观察；D4-14 CTS 未启用（traces=0）。
- **说明**：真·外部依赖，实测已执行到边界并写 blockedReason，非产品缺陷。
