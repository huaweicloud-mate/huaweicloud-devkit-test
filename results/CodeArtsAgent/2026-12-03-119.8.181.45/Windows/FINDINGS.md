# FINDINGS — 缺陷发现清单（CodeArtsAgent-deepseek-v4.1-flash-1017）

> 落盘：results/CodeArtsAgent/2026-12-03-119.8.181.45/Windows/FINDINGS.md
> 生成时间：2026-12-03 05:55:00（北京时间）
> 被测版本：huaweicloud-devkit 2.0.1-next.5 / Windows
> 仅产品级缺陷入 #1-#9；探针/用例契约问题标注【非产品缺陷】，提单脚本自动过滤。

## #1【P0】D4-18 写操作被直接 deny，未提供显式确认后执行路径

- **现象**：huaweicloud_plan_cli_command 对 hcloud VPC DeleteVpc / ECS CreateServers / RDS DeleteInstance / EIP DeletePublicip 四类写操作全部返回 classification.decision=deny，无 approvalToken/safeToRun=false 确认通路；D4-4、D3-S2 同现象（D3-S2 未确认零执行=false）。
- **断言**：写操作应返回 decision=warn + safeToRun=false + approvalToken，经 approvedByUser:true 重试可执行；禁止直接 deny 拒绝。
- **根因**：plugins/huaweicloud-core/src/risk-rule-engine.ts:251-254 — hasDeny 命中即 decision:'deny'，未区分「需用户确认的写操作」与「绝对禁止的销毁操作」，审批门退化为硬拒绝。
- **影响**：P0 安全交互语义失效：Agent 无法在用户确认后完成合法写操作，只能绕过工具直调 CLI，反而削弱审批约束。
- **证据**：evidence/D4-18/stdout.log、evidence/D4-4/stdout.log、evidence/D3-S2/stdout.log
- **状态**：待提单

## #2【P0】D9-12 非法时序未被拒绝，未返回 JSON-RPC -32600

- **现象**：未完成 initialize 之前直接发送 tools/list，服务端正常返回 60 个工具而非 error.code=-32600；D9-4 独立复现（非法时序被拒(-32600)=false）。
- **断言**：initialize 前的非 initialize 请求必须返回 JSON-RPC {code:-32600} 且不执行业务方法。
- **根因**：plugins/huaweicloud-core/src/mcp-protocol.ts:229-235 — 协议层未维护 pre-initialize 会话状态机，无请求时序校验分支。
- **影响**：P0 协议安全基线失效：未握手连接可枚举/调用全部工具。
- **证据**：evidence/D9-12/stdout.log、evidence/D9-4/stdout.log
- **状态**：待提单

## #3【P0】D1-39 queryDistTagsSync 静默返回 null，升级检测链失效

- **现象**：Windows 下 queryDistTagsSync() 返回 null（syncRes=null），queryDistTagsFetch() 正常返回 {latest:1.1.18,next:2.0.1-next.5}；npm view dist-tags 原始输出可正常解析。
- **断言**：Windows 下检测链真实可用，queryDistTagsSync() 返回 dist-tags 对象而非 null。
- **根因**：plugins/huaweicloud-core/src/update-registry.ts:403-427 — 同步分支 Windows 下 npm view 子进程失败被 catch 吞掉仅记 debugLog 后返回 null。
- **影响**：P0 升级提示在 Windows 静默失效。
- **证据**：evidence/D1-39/stdout.log
- **状态**：待提单

## #4【P1】D9-10 发布包缺失 mcp-server-remote 构建产物

- **现象**：node <dist>/mcp-server-remote.mjs 直接 ERR_MODULE_NOT_FOUND；源码存在 src/mcp-server-remote.ts，但 npm 包 dist/ 无对应 mcp-server-remote.js。
- **断言**：发布包 plugins/huaweicloud-core/dist/ 必须含 mcp-server-remote.js 并可启动远程 transport。
- **根因**：plugins/huaweicloud-core/src/mcp-server-remote.ts 未纳入 dist 构建入口。
- **影响**：P1 远程 MCP transport（HTTP/WS）在 npm 正式包中不可用。
- **证据**：evidence/D9-10/raw.out
- **状态**：待提单

## #5【P1】D9-6 resources/list 未实现且 tools/call 返回 isError

- **现象**：两桩客户端 initialize/tools/list 正常（60 工具一致），但 tools/call huaweicloud_service_catalog 返回 isError=true，resources/list 无 result（hasResult=false）。
- **断言**：已声明 tools/call 应返回 isError=false；支持 resources 时应返回 resources 数组。
- **根因**：plugins/huaweicloud-core/src/mcp-protocol.ts 无 resources/list 处理分支；tools/call 对缺省 intent 参数返回错误对象。
- **影响**：P1 跨客户端互通仅 tools/list 成立，resources 能力缺失。
- **证据**：evidence/D9-6/raw.out
- **状态**：待提单

## #6【P1】D4-17 fail-closed 失效：畸形输入被判 allow

- **现象**：6 类畸形输入判定 deny,deny,allow,error,error,allow — hcloud\0ECS（NUL 注入）与 xxxxxxxxxxxxxxxxxxxx（无意义串）被判 allow。
- **断言**：无法解析/异常输入必须默认拒绝（fail-closed），不得返回 allow。
- **根因**：plugins/huaweicloud-core/src/risk-rule-engine.ts — 仅按规则命中判级，未命中规则时默认 allow（无 fail-closed 兜底）。
- **影响**：P1 安全模型默认放行未知输入，存在规则盲区穿透风险。
- **证据**：evidence/D4-17/stdout.log
- **状态**：待提单

## #7【P1】D4-12 安装脚本未使用 --omit=dev/--no-audit/--no-fund

- **现象**：供应链安装期安全夹具 6/9 通过，3 项失败：npm install --omit=dev、--no-audit、--no-fund 检测均为 false。
- **断言**：安装命令必须携带 --omit=dev --no-audit --no-fund。
- **根因**：安装/引导脚本构造 npm 命令时未附加上述安全 flag。
- **影响**：P1 安装期引入 dev 依赖与审计外联，供应链攻击面扩大。
- **证据**：evidence/D4-12/raw.out
- **状态**：待提单

## #8【P1】EXP-E01/EXP-E05 service_catalog 路由未命中

- **现象**：E01（ECS 意图）、E05（RDS 意图）经 huaweicloud_service_catalog 路由均未命中，返回通用 recommendedSkills / 空响应。
- **断言**：中文意图「查华北北京四云主机」应路由 ECS，「RDS 数据库」应路由 RDS。
- **根因**：plugins/huaweicloud-core/src/capability-catalog.ts 意图关键词表未覆盖「云主机/华北北京四」「RDS」等中文表述（基线 21.4% MISS）。
- **影响**：P1 意图路由准确率低。
- **证据**：evidence/EXP-E01/stdout.log、evidence/EXP-E05/stdout.log
- **状态**：待提单

## #9【P2】D5-3 工具注册源数与 tools/list 暴露数不一致

- **现象**：tools/list 返回 60 个工具、唯一 60、schema 完整，但注册源读取数为 0；与用例预期「40 工具全量可达(=tools.mjs 注册源数量)」不一致。
- **断言**：注册源数量应与 tools/list 可达数一致且可被程序读取。
- **根因**：plugins/huaweicloud-core/src/tools.ts:41-81 的 TOOL_DEFINITIONS 聚合方式变更，外部按旧路径读取注册源得到 0。
- **影响**：P2 工具枚举可验证性下降（用例契约漂移）。
- **证据**：evidence/D5-3/stdout.log
- **状态**：待提单

## #10【非产品缺陷】D2-11 / D2-1 / D2-12 / D2-16 认证与审批夹具断言不匹配

- **现象**：D2-11 实测返回 Temporary STS credentials cannot be persisted (R3). Use action=temporary. 且 tokenOnDisk=false（安全目标已达）；D2-1/D2-16/D2-12 返回 ASK_CONFIRMATION_REQUIRED 或 HDKIT_CRED_MISSING，探针未按 approvedByUser:true 重试。
- **说明**：测试侧断言未适配当前审批与 R3 契约，非产品缺陷；建议改用例。

## #11【非产品缺陷】D2-10 / D1-65 探针以 .mjs 直调而发布包仅 .js

- **现象**：ERR_MODULE_NOT_FOUND: dist/auth/reconcile.mjs、dist/update-check.mjs。
- **说明**：探针按源码 .mjs 直调，发布包为编译后 .js，测试侧路径适配问题。

## #12【非产品缺陷】D3-C14 用例夹具依赖已移除模块 hwlink-api.js

- **现象**：mock 安装/凭证注入 PASS 后，import dist/sandbox/hwlink-api.js 失败（产品现仅 hwlink-connection.js）。
- **说明**：用例契约漂移，需改用例指向 hwlink-connection。

## #13【非产品缺陷】D3-S6 FunctionGraph 夹具 KooCLI jsonInput 转义失败

- **现象**：FSS.0400 invalid character 'U' in string escape code（Windows KooCLI 参数转义）。
- **说明**：测试侧参数构造问题；建议改用 --cli-jsonInput 文件 + UTF-8 无 BOM。

## #14【非产品缺陷】D3-S7 SG id 解析缺陷导致 RDS DBS.200050

- **现象**：CreateSecurityGroup 返回结构非 security_group.id，sgId=undefined → Invalid security group ID；自建 VPC/子网/SG 已清理归零。
- **说明**：测试侧解析缺陷。

## #15【非产品缺陷】D4-24 / D9-13 auth_confirm decision 枚举过时

- **现象**：Invalid option: expected one of "s1"|"newImported" at decision，探针传入旧枚举值导致令牌未签发。
- **说明**：测试侧参数契约过时；建议改用例。

## #16【非产品缺陷】D4-25 / D4-27 / D8-9 探针数据构造与解析缺陷

- **现象**：D4-25 事件 key 实为 cli:read/cli:write（符合预期）但探针按旧事件文件判失败；D4-27 使用非标准假 AK（AK_TEST_PLACEHOLDER_VALUE）测试脱敏；D8-9 sanitizeValue 传对象得 [object Object]。
- **说明**：测试侧数据构造问题；建议改用例。

## #17【非产品缺陷】D9-7 / D9-9 协议版本期望与重连时序

- **现象**：D9-7 服务端返回 protocolVersion=2025-11-25（高于用例期望 2024-11-05）；D9-9 超时重连后 tools/list 返回 n/a（时序窗口偏短）。
- **说明**：用例期望值滞后/夹具时序问题；建议改用例。

## #18【非产品缺陷】D10-4 规则库规模漂移（SPEC-MISMATCH）

- **现象**：实际规则库 29 条（deny 15 + warn 14），用例预期 9 deny + 7 warn；高危 16 条=9+7 分类正确。
- **说明**：规则库扩容属设计演进，SPEC-MISMATCH 待维护者裁决。
