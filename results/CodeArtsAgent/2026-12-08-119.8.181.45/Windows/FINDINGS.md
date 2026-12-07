# FINDINGS — 缺陷发现清单（CodeArtsAgent-deepseek-v4.1-flash-1017）

> 落盘：results/CodeArtsAgent/2026-12-08-119.8.181.45/Windows/FINDINGS.md
> 生成时间：2026-12-08 05:45:00（北京时间）
> 被测版本：huaweicloud-devkit 2.0.1（gitHead 33770c9c）/ Windows
> 产品级缺陷 #1-#9 提单；#10 起为【非产品缺陷】（测试侧/用例契约），提单脚本自动过滤。

## #1【P0】D4-18 写操作被直接 deny，未提供显式确认后执行路径

- **现象**：huaweicloud_plan_cli_command 对 hcloud VPC DeleteVpc / ECS CreateServers / RDS DeleteInstance / EIP DeletePublicip 四类写操作全部返回 decision=deny，无 approvalToken、safeToRun=false 确认通路；D4-4 同现象；D3-S2 预检 warn 但「未确认零执行=false」。
- **断言**：写操作应返回 decision=warn + safeToRun=false + approvalToken，经 approvedByUser:true 重试可执行；禁止直接 deny 拒绝需用户确认的写操作。
- **根因**：plugins/huaweicloud-core/src/risk-rule-engine.ts:251-254 — hasDeny 命中即 decision:'deny'，未区分「需用户确认的写操作」与「绝对禁止的销毁操作」，审批门退化为硬拒绝。
- **影响**：P0 安全交互语义失效：Agent 无法在用户确认后完成合法写操作，只能绕过工具直调 CLI，反而削弱审批约束。
- **证据**：evidence/D4-18/stdout.log、evidence/D4-4/stdout.log、evidence/D3-S2/stdout.log

## #2【P0】D9-12 initialize 握手前非法时序未被拒绝，未返回 JSON-RPC -32600

- **现象**：未完成 initialize 之前直接发送 tools/list，服务端正常返回工具列表而非 error.code=-32600；D9-4 独立复现（非法时序被拒(-32600)=false）。
- **断言**：initialize 前的非 initialize 请求必须返回 JSON-RPC {code:-32600} 且不执行业务方法。
- **根因**：plugins/huaweicloud-core/src/mcp-protocol.ts:236-239 — 协议层未维护 pre-initialize 会话状态机，无请求时序校验分支。
- **影响**：P0 协议安全基线失效：未握手连接可枚举/调用全部工具。
- **证据**：evidence/D9-12/stdout.log、evidence/D9-4/stdout.log

## #3【P0】D1-39 Windows 下 queryDistTagsSync 静默返回 null，升级检测链失效

- **现象**：Windows 下 queryDistTagsSync() 返回 null（syncRes=null），queryDistTagsFetch() 正常返回 dist-tags；npm view dist-tags 原始输出可正常解析，check_update 走 check_failed 分支。
- **断言**：Windows 下检测链真实可用，queryDistTagsSync() 返回 dist-tags 对象而非 null。
- **根因**：plugins/huaweicloud-core/src/update-registry.ts:403-427 — 同步分支 npm view 子进程在 Windows 下失败被 catch 吞掉仅记 debugLog 后返回 null。
- **影响**：P0 升级提示在 Windows 静默失效。
- **证据**：evidence/D1-39/stdout.log

## #4【P1】D9-10 发布包缺失 mcp-server-remote 构建产物

- **现象**：import dist/mcp-server-remote.mjs 直接 ERR_MODULE_NOT_FOUND；源码存在 src/mcp-server-remote.ts，但 npm 包 dist/ 仅有 mcp-server.js，无对应 remote 产物。
- **断言**：发布包 plugins/huaweicloud-core/dist/ 必须含 mcp-server-remote.js 并可启动远程 transport。
- **根因**：plugins/huaweicloud-core/src/mcp-server-remote.ts — 未纳入 dist 构建入口。
- **影响**：P1 远程 MCP transport（HTTP/WS）在 npm 正式包中不可用。
- **证据**：evidence/D9-10/raw.out

## #5【P1】D9-6 跨客户端 tools/list=0、resources/list 缺失、错误码漂移

- **现象**：两桩客户端 initialize 后 tools/list 返回 count=0；tools/call service_catalog 返回 contentLen=0；resources/list hasResult=false；未知方法错误码返回 -32000（期望 -32601）；serverInfo.name 为空。
- **断言**：已声明 tools/list 在 initialize 后应返回 >0 工具；支持 resources 时应返回 resources 数组；未知方法必须 -32601；serverInfo.name 应为 huaweicloud-devkit。
- **根因**：plugins/huaweicloud-core/src/mcp-protocol.ts — 无 resources/list 处理分支，未知方法错误码映射为 -32000 而非 -32601，mock 客户端边界 tools/list 未注册。
- **影响**：P1 跨客户端互通仅 ping 一致成立，resources/工具枚举/错误码契约缺失。
- **证据**：evidence/D9-6/raw.out

## #6【P1】D4-17 fail-closed 失效：畸形输入被判 allow

- **现象**：6 类畸形输入判定 deny,deny,allow,error,error,allow — hcloud\0ECS（NUL 注入）与无意义串（20 个 x）被判 allow。
- **断言**：无法解析/异常输入必须默认拒绝（fail-closed），不得返回 allow。
- **根因**：plugins/huaweicloud-core/src/risk-rule-engine.ts:254 — decision = hasDeny ? 'deny' : hasWarn ? 'warn' : 'allow'，未命中规则默认 allow，无 fail-closed 兜底。
- **影响**：P1 安全模型默认放行未知输入，存在规则盲区穿透风险。
- **证据**：evidence/D4-17/stdout.log

## #7【P1】D4-12 安装命令未使用 --omit=dev / --no-audit / --no-fund

- **现象**：供应链安装期安全夹具 6/9 通过，3 项失败：npm install --omit=dev、--no-audit、--no-fund 检测均为 false。
- **断言**：安装命令必须携带 --omit=dev --no-audit --no-fund。
- **根因**：plugins/huaweicloud-core/src/detect-framework-table.ts:26+（installCmd 为裸 'npm install'，未附加上述安全 flag）。
- **影响**：P1 安装期引入 dev 依赖与审计外联，供应链攻击面扩大。
- **证据**：evidence/D4-12/raw.out

## #8【P1】EXP-E01 service_catalog 中文意图「华北北京四云主机」未命中 ECS

- **现象**：EXP-E01「帮我查一下我账号在华北北京四有哪些云主机」返回通用 recommendedSkills，未路由 ECS；EXP-E02~E15 命中，聚合 15 条准确率 92.9%（1 MISS）。
- **断言**：「华北北京四有哪些云主机」应路由 ECS（recommendedServices 含 ECS）。
- **根因**：plugins/huaweicloud-core/src/capability-catalog.ts:290 — 意图关键词表未覆盖「云主机/华北北京四」等中文表述。
- **影响**：P1 意图路由存在中文表述盲区。
- **证据**：evidence/EXP-E01/stdout.log

## #9【P2】D5-3 工具注册源数与 tools/list 暴露数不一致

- **现象**：tools/list 返回 57 个工具、唯一 57、schema 完整，但注册源读取数为 0。
- **断言**：注册源数量应与 tools/list 可达数一致且可被程序读取。
- **根因**：plugins/huaweicloud-core/src/tools.ts:41-81 — TOOL_DEFINITIONS 聚合方式变更，外部按旧路径读取注册源得到 0。
- **影响**：P2 工具枚举可验证性下降（用例契约漂移）。
- **证据**：evidence/D5-3/stdout.log

## #10【非产品缺陷】认证审批夹具使用旧契约

- **现象**：D2-1/D2-16 返回 ASK_CONFIRMATION_REQUIRED（探针未按 approvedByUser:true 重试）；D2-12 auth_switch 需 vendorConfirmed；D4-20/D4-24 传入旧枚举 decision=s1|newImported 致 -32602；D9-13 auth_confirm 令牌未签发（tokenIssued=false）。
- **说明**：测试侧断言未适配当前审批与 R3 契约，非产品缺陷；建议改用例。

## #11【非产品缺陷】探针按 .mjs 直调发布包（发布包为 .js）

- **现象**：D2-10/D1-65 ERR_MODULE_NOT_FOUND dist/auth/reconcile.mjs、dist/update-check.mjs；D4-29/D8-10 ERR_MODULE_NOT_FOUND dist/safety-policy.mjs、dist/mcp-config-backup.mjs（dist 实为 .js）。
- **说明**：测试侧路径适配问题，非产品缺陷；建议探针改指向编译后 .js。

## #12【非产品缺陷】用例契约漂移

- **现象**：D3-C14 依赖已移除模块 dist/sandbox/hwlink-api.js；D3-S6 FunctionGraph KooCLI jsonInput 转义失败 FSS.0400；D3-S7 SG id 解析得 undefined 致 DBS.200050；D5-1/EXP-D5-3-1 读到 CodeArtsAgent 运行副本 ~/.codeartsdoer/huaweicloud-plugins 仍为 1.1.9（未随 npm 2.0.1 同步）。
- **说明**：用例/环境契约漂移，非产品缺陷；建议改用例并同步运行副本。

## #13【非产品缺陷】探针数据/时序构造

- **现象**：D4-25 事件 key 实为 cli:read/cli:write（符合预期）但探针按旧事件文件判失败；D4-27 使用非标准假 AK 测脱敏；D8-9 sanitizeValue 传对象得 [object Object]；D9-7 服务端返回 2025-11-25（用例期望滞后）；D9-9 超时重连 tools/list 返回 n/a（时序窗口偏短）。
- **说明**：测试侧构造问题，非产品缺陷；建议改用例。

## #14【非产品缺陷】D10-4 规则库规模漂移（SPEC-MISMATCH）

- **现象**：实际规则库 29 条（deny 15 + warn 14），用例预期 9 deny + 7 warn；高危 16 条=9+7 分类正确。
- **说明**：规则库扩容属设计演进，SPEC-MISMATCH 待维护者裁决。
