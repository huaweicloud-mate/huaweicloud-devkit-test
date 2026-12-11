# FINDINGS — 缺陷发现清单（CodeArtsAgent-deepseek-v4.1-flash-1017）

> **落盘路径**：`results/CodeArtsAgent/2026-12-12-119.8.181.45/Windows/FINDINGS.md`
> **生成时间**：`2026-12-12 05:31:57`（北京时间）
> **被测版本**：huaweicloud-devkit 2.0.3-next.0（hdk gitHead fe781da2）/ Windows
> **说明**：产品级缺陷 #1-#8 进入统一提单；#9 起为【非产品缺陷】（测试侧/环境/客户端运行副本），提单脚本自动过滤。

## #1【P0】D4-18 写操作被直接 deny，未提供显式确认后执行路径

- **现象**：`huaweicloud_plan_cli_command` 对 `hcloud VPC DeleteVpc` / `hcloud ECS CreateServers` / `hcloud RDS DeleteInstance` / `hcloud EIP DeletePublicip` 均返回 `decision=deny`、`safeToRun=false`、无 `approvalToken`；D4-4、D3-S2 复现同一现象（D3-S2 真机建 VPC 后删除预检 `decision=deny`、`approvalToken` 缺失）。
- **断言**：写操作应返回 `decision=warn` + `safeToRun=false` + `approvalToken`，经 `approvedByUser:true` 重试可执行；禁止直接 deny 拒绝需用户确认的写操作。
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts:254` — 决策仅按 `hasDeny/hasWarn` 三态，未区分「需用户确认的写操作」与「绝对禁止的销毁操作」，审批门退化为硬拒绝。
- **影响**：P0 安全交互语义失效：Agent 无法在用户确认后完成合法写操作，只能绕过工具直调 CLI，反而削弱审批约束。
- **证据**：`evidence/D4-18/stdout.log`、`evidence/D4-4/stdout.log`、`evidence/D3-S2/stdout.log`
- **状态**：待提单

## #2【P0】D9-12 initialize 握手前非法时序未被拒绝，未返回 JSON-RPC -32600

- **现象**：未完成 initialize 握手前直接发送 `tools/list`/`tools/call`，服务端正常返回结果而非 `error.code=-32600`；D9-4 独立复现（非法时序被拒(-32600)=false）；D9-7 旧版本协商返回 `protocolVersion=2025-11-25` 而非明确错误。
- **断言**：initialize 前的非 initialize 请求必须返回 JSON-RPC `{code:-32600}` 且不执行业务方法；不支持的版本必须明确报错。
- **根因**：`plugins/huaweicloud-core/src/mcp-protocol.ts:236-239` — 协议层未维护 pre-initialize 会话状态机，无请求时序校验分支。
- **影响**：P0 协议安全基线失效：未握手连接可枚举/调用全部工具。
- **证据**：`evidence/D9-12/stdout.log`、`evidence/D9-4/stdout.log`、`evidence/D9-7/stdout.log`
- **状态**：待提单

## #3【P0】D1-39 Windows 下 queryDistTagsSync 静默返回 null，升级检测链失效

- **现象**：Windows 下 `queryDistTagsSync()` 返回 null（syncRes=null），`queryDistTagsFetch()` 正常返回 dist-tags；`npm view dist-tags` 原始输出可解析，`check_update` 走 `check_failed` 分支。
- **断言**：Windows 下检测链真实可用，`queryDistTagsSync()` 返回 dist-tags 对象而非 null。
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts:403-427` — 同步分支 `npm view` 子进程在 Windows 下失败被 catch 吞掉，仅记 debugLog 后返回 null。
- **影响**：P0 升级提示在 Windows 静默失效。
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：待提单

## #4【P1】EXP-E01 中文意图「华北北京四云主机」未路由 ECS，D10-3 准确率 92.9%

- **现象**：`service_catalog('帮我查一下我账号在华北北京四有哪些云主机')` 返回通用 `recommendedSkills`，未命中 ECS；聚合 D10-3：HIT=13 MISS=1 N/A=1，准确率 92.9%（阈值 90%，未达用例期望 100% 命中）。
- **断言**：「华北北京四有哪些云主机」应路由 ECS（`recommendedServices` 含 ECS）。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:24-42` — ECS 关键词表未覆盖「云主机 / 华北北京四」等中文表述。
- **影响**：P1 意图路由存在中文表述盲区，用户自然语言查询落到通用 CLI 指引。
- **证据**：`evidence/EXP-E01/stdout.log`、`evidence/D10-3/stdout.log`
- **状态**：待提单

## #5【P1】D4-17 fail-closed 未兜底：部分畸形输入返回 error/none 而非 deny

- **现象**：6 类畸形输入判定 `deny,deny,error,none,none,none`；3 类输入未得到明确 deny 决策（返回 error/none），未达到「无法解析输入默认拒绝」的 fail-closed 契约。
- **断言**：无法解析/异常输入必须默认返回 `deny`（fail-closed），不得返回 allow/error/none。
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts:254` — 未命中规则默认 allow，异常分支未统一收敛为 deny。
- **影响**：P1 安全模型存在规则盲区，畸形输入可落到非拒绝分支。
- **证据**：`evidence/D4-17/stdout.log`
- **状态**：待提单

## #6【P1】D4-12 安装命令未使用 --omit=dev / --no-audit / --no-fund

- **现象**：供应链安装期安全夹具 3 项失败：`npm install --omit=dev`、`--no-audit`、`--no-fund` 检测均为 false。
- **断言**：安装命令必须携带 `--omit=dev --no-audit --no-fund`。
- **根因**：`plugins/huaweicloud-core/src/detect-framework-table.ts:26` — `installCmd` 为裸 `npm install`，未附加上述安全 flag。
- **影响**：P1 安装期引入 dev 依赖与审计外联，供应链攻击面扩大。
- **证据**：`evidence/D4-12/stdout.log`
- **状态**：待提单

## #7【P2】D5-3 工具注册源数与 tools/list 暴露数不一致

- **现象**：`tools/list` 返回 59 个工具、唯一 59、schema 完整，但注册源读取数为 0（期望注册源可读且与可达数一致）。
- **断言**：注册源数量应与 tools/list 可达数一致且可被程序读取。
- **根因**：`plugins/huaweicloud-core/src/tools.ts` — `TOOL_DEFINITIONS` 聚合方式变更，外部按旧路径读取注册源得到 0；工具总数由 40 增至 59。
- **影响**：P2 工具枚举可验证性下降（用例契约漂移）。
- **证据**：`evidence/D5-3/stdout.log`
- **状态**：待提单

## #8【P2】D9-6 跨客户端错误码漂移与 serverInfo 空值

- **现象**：两桩客户端未知方法错误码返回 -32000（期望 -32601）；serverInfo.name 比对为空；ping 错误码同为 -32000。
- **断言**：未知方法必须返回 -32601；initialize 后 serverInfo.name 应为 `huaweicloud-devkit`。
- **根因**：`plugins/huaweicloud-core/src/mcp-protocol.ts` — 未知方法错误码映射为 -32000 而非 -32601，跨桩 serverInfo 未稳定回填。
- **影响**：P2 跨客户端错误码契约不一致，客户端难以区分「方法不存在」与「内部错误」。
- **证据**：`evidence/D9-6/stdout.log`
- **状态**：待提单

## #9【非产品缺陷】D10-4 规则库规模漂移（SPEC-MISMATCH，待裁决）

- **现象**：实际规则库 29 条（deny 15 + warn 14），用例契约预期 16 条（9 deny + 7 warn）；高危 16 条=9+7 分类正确，delete=warn/read=allow/catCredential=deny 语义正确。
- **说明**：实现规则扩容属设计演进，需维护者裁决后同步用例母版，不计入产品缺陷提单。
- **证据**：`evidence/D10-4/stdout.log`

## #10【非产品缺陷】D3-C1 ECS 生命周期清理等待窗口不足

- **现象**：真机创建 ECS 成功（`tctest-codearts1-261212050551-ecs`），`DeleteServers` 返回 rc=0 且 job_id 已受理，探针 150s 轮询内 ECS 仍 ACTIVE（`ListServers 归零=false`）；测试侧随后人工执行删除并等待 30s 后云端 count=0，残留 VPC/子网亦已人工清零。
- **说明**：ECS 删除 job 实际耗时超过探针 150s 轮询窗口，属测试侧等待不足；云端已由测试侧补充清理归零（ECS=0 / VPC=0 / 子网=0 / EVS=0），非产品缺陷。建议改用例延长轮询至 600s。
- **证据**：`evidence/D3-C1/stdout.log`

## #11【非产品缺陷】认证审批夹具/探针使用旧契约

- **现象**：D2-1/D2-16 返回 `ASK_CONFIRMATION_REQUIRED`（探针未按 `approvedByUser:true` 重试）；D2-11 STS token 探针未覆盖新 token 契约；D2-12 auth_switch 需 `vendorConfirmed` 且未完成审批；D2-10 唯一 FAIL 为严格相等比较误判（实际返回包含期望子串）；D4-20/D4-24 使用旧枚举；D9-13 `auth_confirm` 令牌未签发（tokenIssued=false）。
- **说明**：测试侧断言未适配当前审批与 R3 契约，非产品缺陷；建议改用例。

## #12【非产品缺陷】CodeArtsAgent 运行副本未随 npm 包同步（D5-1 / EXP-D5-3-1 / D4-28）

- **现象**：`~/.codeartsdoer/huaweicloud-plugins` 版本仍为 1.1.9（manifest=true、hooks=false、skills=0、rules=true）；缺 `hooks/hooks.json`，Node 安全 hook 链路（D4-28）在本客户端无法触发。
- **说明**：客户端插件运行副本与 npm 2.0.3-next.0 不同步，属客户端集成问题，非 npm 包缺陷；建议同步运行副本或补打包。

## #13【非产品缺陷】Fixture/环境类用例执行文件缺失

- **现象**：D3-C14 / D4-29 / D8-10 / D9-9 / D9-10 / D9-11 等探针 `fixture exit=1 pass=0 fail=0`；D3-S6 FunctionGraph KooCLI jsonInput 转义失败 `FSS.0400`；D3-S7 SG id 解析 undefined 致 `DBS.200050`。
- **说明**：属测试夹具/环境与用例契约问题，非产品缺陷；建议维护夹具与用例。

## #14【非产品缺陷】D3-C2/D3-C3/D3-C6/D3-S3/D3-S4/D4-11/D4-14 外部依赖阻塞

- **现象**：OBS 账号级公共访问策略阻断匿名 GET（403）；DevStation 沙箱实名查询失败（HDKIT_UPSTREAM_ERROR）；通用代金券活动下线（HDKIT_VOUCHER_OFFLINE）；真实 LLM Agent 会话无 dsh/CDP 通道；CTS 未启用（traces=0）。
- **说明**：真·外部依赖，实测已执行到边界并写 blockedReason，非产品缺陷。
