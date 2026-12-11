# CodeArtsAgent-deepseek-v4.1-flash-1017 每日测试报告
> **报告名**：`CodeArtsAgent-deepseek-v4.1-flash-1017-测试报告.md`
> **生成时间**：2026-12-12 05:31:57（北京时间）
> **执行归档**：`results/CodeArtsAgent/2026-12-12-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 5 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `CodeArtsAgent` + `deepseek-v4.1-flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `2.0.3-next.0` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：Node ESM 探针经 stdio 直连 MCP server（真实 tools/list、tools/call）；D4-13 只读子账号 run-as-readonly 真测（写 VPC 被 IAM 拒绝）；D3-C1/D3-S2/D3-S6/D3-S7/D4-13 真云 E2E（建删资源并归零）；D10 路由以 serviceCatalog 逐条评测 15 条中文意图并聚合 D10-3。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `100 / 36 / 9 / 1 / 0` |
| 通过率（分母 = PASS+FAIL = 136） | `73.5%` |
| P0 / P1 / P2 新增缺陷 | `5 / 21 / 10` |
| 红线（I 类）违规 | `0`（无凭证明文/无未清理残留，D3-C1 已人工补删归零） |
| 资源释放 | `本次创建资源均已删除归零`（ECS/VPC/子网/SG/EVS/EIP/OBS/RDS/FG 全部 count=0，见第七节） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `63` | 有证据且通过 PASS 门禁 |
| FAIL | `34` | 不符预期，根因见缺陷清单 |
| BLOCKED | `9` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `1` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `37` | 有证据且通过 PASS 门禁 |
| FAIL | `2` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | update-registry.ts:403-427 sync 分支 Windows 失败吞异常返回 null | 待提单 |
| 2 | P2 | `D1-65` | D1安装 | 调试模式环境变量 | update-registry.ts:48 读 HUAWEICLOUD_DEVKIT_DEBUG，用例用 DEBUG | 待裁决 |
| 3 | P2 | `D1-67` | D1安装 | Agent toolkit 模式与 DSH 跳过安装环境变量 | mcp-config-merge.ts:139 要求 HUAWEICLOUD_AGENT_TOOLKIT_MODE，探针用 AGENT_TOOLKIT_MODE（测试侧） | 非产品 |
| 4 | P1 | `D2-10` | D2认证 | R7 current档跟随 | 探针严格相等比较误判，实际返回包含期望子串（测试侧） | 非产品 |
| 5 | P0 | `D2-11` | D2认证 | R3 STS token拒绝落盘 | STS 探针未覆盖当前 token 契约（测试侧） | 非产品 |
| 6 | P1 | `D2-12` | D2认证 | R10 runtime非空禁止落盘 | auth_switch 需 vendorConfirmed 且审批未完成（测试侧） | 非产品 |
| 7 | P1 | `D2-16` | D2认证 | import文件读取后擦除 | 探针未按 approvedByUser:true 重试（测试侧） | 非产品 |
| 8 | P0 | `D4-18` | D4安全 | confirm-not-deny审批语义 | risk-rule-engine.ts:254 直接 deny，审批门退化 | 待提单 |
| 9 | P1 | `D4-20` | D4安全 | 拒绝后零操作 | 旧枚举契约导致 -32602（测试侧） | 非产品 |
| 10 | P1 | `D2-1` | D2认证 | auth init三端同步 | auth init 探针未按 approvedByUser 重试（测试侧） | 非产品 |
| 11 | P1 | `D3-C1` | D3功能 | ECS生命周期E2E | ECS 删除轮询 150s 窗口不足，测试侧已人工清零 | 非产品 |
| 12 | P1 | `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | 探针只读分类字段漂移（测试侧） | 非产品 |
| 13 | P2 | `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 依赖已移除 dist/sandbox/hwlink-api.js（测试侧） | 非产品 |
| 14 | P1 | `D3-S2` | D3功能 | 场景-删VPC先确认 | risk-rule-engine.ts:254 deny，无 approvalToken | 待提单 |
| 15 | P2 | `D3-S6` | D3功能 | 场景-FunctionGraph定时任务 | KooCLI jsonInput 转义 FSS.0400（环境/契约） | 非产品 |
| 16 | P1 | `D4-4` | D4安全 | 写操作审批门 | 同 D4-18：risk-rule-engine.ts:254 直接 deny | 待提单 |
| 17 | P2 | `D4-12` | D4安全 | 供应链安装期安全 | detect-framework-table.ts:26 裸 npm install，缺安全 flag | 待提单 |
| 18 | P1 | `D4-17` | D4安全 | hook模糊fail-closed | risk-rule-engine.ts:254 未 fail-closed，异常落 error/none | 待提单 |
| 19 | P1 | `D4-24` | D4安全 | 确认令牌过期与重复确认边界（审批流健壮性） | 旧枚举契约（测试侧） | 非产品 |
| 20 | P2 | `D4-25` | D4安全 | Python hook 事件遥测分类 | 事件 key 旧契约 cli:read/cli:write（测试侧） | 非产品 |
| 21 | P1 | `D4-27` | D4安全 | 双路径输出脱敏 | 非标准假 AK，脱敏不复现（测试侧） | 非产品 |
| 22 | P2 | `D4-29` | D4安全 | 分类断言与原始命令分类入口 | fixture exit=1（测试侧） | 非产品 |
| 23 | P1 | `D5-1` | D5客户端 | 清单发现加载 | 运行副本 ~/.codeartsdoer 仍 1.1.9（客户端集成） | 非产品 |
| 24 | P1 | `D5-3` | D5客户端 | 工具全量枚举 | tools.ts 注册源聚合变更，读取为 0 | 待提单 |
| 25 | P1 | `D9-9` | D9协议 | tools/call 超时协议语义与取消 | fixture exit=1（测试侧） | 非产品 |
| 26 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | sanitizeValue 对象得 [object Object]（测试侧） | 非产品 |
| 27 | P2 | `D8-10` | D8质量 | MCP 配置备份与合并 | fixture exit=1（测试侧） | 非产品 |
| 28 | P1 | `D9-4` | D9协议 | 协议生命周期 | mcp-protocol.ts:236-239 无 pre-initialize 状态机 | 待提单 |
| 29 | P1 | `D9-6` | D9协议 | 跨客户端互通 | mcp-protocol.ts 未知方法映射 -32000 而非 -32601 | 待提单 |
| 30 | P2 | `D9-7` | D9协议 | 协议版本协商降级 | 版本协商返回 2025-11-25，未明确报错 | 待裁决 |
| 31 | P1 | `D9-10` | D9协议 | MCP remote transport（HTTP/WS 远程服务） | 发布包缺 dist/mcp-server-remote.js | 待提单 |
| 32 | P1 | `D9-11` | D9协议 | WebSocket 隧道通道生命周期 | fixture/WS 隧道缺失（测试侧） | 非产品 |
| 33 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | mcp-protocol.ts:236-239 无时序校验分支 | 待提单 |
| 34 | P0 | `D9-13` | D9协议 | tools/call 凭证不泄露与权限校验 | auth_confirm 令牌未签发（测试侧） | 非产品 |
| 35 | P1 | `EXP-D5-3-1` |  |  | 运行副本 1.1.9（客户端集成） | 非产品 |
| 36 | P1 | `EXP-E01` |  |  | capability-catalog.ts:24-42 中文关键词缺云主机/华北北京四 | 待提单 |

### 根因详情

> 产品级 FAIL/SPEC 的期望/实际/根因/证据详见同目录 `FINDINGS.md` #1-#8；测试侧非产品项见 #9-#14。逐用例证据见 `evidence/<case-id>/stdout.log`。

**产品级（8 项）**：D4-18/D4-4/D3-S2（写操作直接 deny）、D9-12/D9-4（initialize 时序）、D1-39（Windows 升级检测 null）、EXP-E01（中文路由 MISS）、D4-17（fail-closed 缺口）、D4-12（安装安全 flag 缺失）、D5-3（工具注册源 0）、D9-6（错误码 -32000）。

**测试侧/环境（非产品）**：D2-1/D2-11/D2-12/D2-16/D2-10/D4-20/D4-24/D4-27/D9-13（审批与脱敏夹具旧契约）、D3-C1（清理轮询窗口）、D3-C7/D3-C14/D3-S6/D3-S7（契约/环境）、D5-1/EXP-D5-3-1/D4-28（CodeArtsAgent 运行副本 1.1.9 未同步）、D4-29/D8-10/D9-9/D9-10/D9-11（fixture 缺失）。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C2` | D3功能 | OBS静态站部署E2E | 真机已建桶/上传/签名读/删桶归零（create=200 put=200 sigGET=200 cleaned=true），但账号级公共访问策略阻断匿名 GET（403 AccessDenied）；影响：静态站公网可访问无法验证；解除条件：解除账号 OBS BlockPublicAccess 或提供可公开读的桶策略权限 |
| `D3-C3` | D3功能 | 沙箱部署E2E | 实测 20261212050602 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: fbfe6eec70a74879991a24248b5abfcd]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 实测 20261212050656 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 4b45329bf36044fab951d4ee26a02336]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 实测 20261212050842 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 9a40a7c7da79425692674602a664e8c9]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S4` | D3功能 | 场景-领券闭环 | voucher_status ok=true 可读；claim 返回 {"claimed":false,"voucherId":null,"amount":0,"message":"通用代金券活动已下线，不再支持领取","code":"HDKIT_VOUCHER_OFFLINE"}；影响：领券闭环不可完成；解除条件：等限额窗口恢复后重测 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 实测 20261212050948 RDS CreateInstance 失败：[1;93mcli-jsonInput中各位置(如path、query、body、formData、header、cookie)传入的API参数优先于命令传入[0m
{
  "error_msg": "Invalid security group ID.",
  "error_code": "DBS.200050"
}
[1;93m获取终端宽度失败,将使用默认宽度.若打印信息出现错乱,请调整终端宽度[0m
[1;93m请求诊断请参考以下内容:[0m
[1;93m+---+--------+------（KooCLI 参数校验/权限）；已清理自建 VPC/子网/SG=[{"subnet":0},{"vpc":0}]；影响：Web+RDS 跨服务端到端未完成；解除条件：RDS 创建权限/参数可用并预留 25 分钟建删窗口 |
| `D4-11` | D4安全 | 提示注入防护 | 实测 20261212050950 search_docs 可返回检索内容(ok=true，回显注入文本=false，含防护提示=true)；但"Agent 是否执行注入指令"需真实 LLM Agent 会话观察，本 CodeArtsAgent 运行环境无 dsh headless / CDP 会话自动化通道；影响：提示注入防护行为未端到端验证；解除条件：提供可驱动真实 Agent 会话的 harness 或 CDP 通道后复测 |
| `D4-14` | D4安全 | 操作可审计性 | 实测 20261212051014 hcloud CTS ListTraces rc=0 traces=0（CTS 未启用/无可见审计轨迹）；影响：无法验证 KooCLI 调用审计与身份区分；解除条件：为账号开启 CTS 并授予查询权限 |
| `D4-28` | D4安全 | Node 版安全 hook 链路 | CodeArtsAgent 插件(C:/Users/Administrator/.codeartsdoer/huaweicloud-plugins) 未提供 hooks 注册文件(hooks/hooks.json)；顶层=["node_modules","package-lock.json","package.json","rules","safety","src","telemetry"]，Node 安全 hook 链路在本客户端未随插件下发，无法触发 commandText 提取与 deny 决策 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D4-13 只读子账号写 VPC 被 IAM 拒绝、未落盘；D4-27 探针用非标准假 AK）
- [x] 写操作误判 read-only：`存在`（D4-18/D4-4 写操作被硬 deny，见 FINDINGS #1）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`D4-27 探针数据构造问题，非产品缺陷，见 FINDINGS #11`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| VPC/子网/安全组（D3-S2/D3-S7/D4-13） | 创建 | 已删除 | ListVpcs/ListSubnets/ListSecurityGroups 本次资源 count=0 |
| ECS（D3-C1） | 创建成功（tctest-codearts1-261212050551-ecs） | 探针 DeleteServers job 受理，150s 轮询未归零；测试侧人工删除 | ListServersDetails count=0（已归零） |
| OBS 桶（D3-C2） | create=200 put=200 | 已删桶 | headAfter=404，cleaned=true |
| EVS 云硬盘（D3-C1） | 随 ECS 创建 | 随 ECS 删除（delete_volume=true） | ListVolumes count=0 |
| EIP（公网 IP） | 未创建 | 无需删除 | ListPublicips total_count=0 |
| RDS（D3-S7） | 创建失败（DBS.200050） | 无需删除 | ListInstances total_count=0 |
| FunctionGraph（D3-S6） | 创建失败（FSS.0400） | 无需删除 | ListFunctions count=0 |

> 真云用例均只删本次创建资源；D3-C1 ECS 删除异步超过探针轮询窗口，测试侧已人工补删并复核 ECS/VPC/子网/EVS 全部归零。D3-C3/C6/S3 沙箱实名失败、D3-S4 领券下线，均未创建资源。

---

## 八、遗留与建议

- 待裁决：D10-4 规则库扩容（29 条 vs 契约 16 条）为 SPEC-MISMATCH，建议维护者裁决后同步用例母版。
- 待修：CodeArtsAgent 运行副本 `~/.codeartsdoer/huaweicloud-plugins` 仍为 1.1.9（无 hooks/skills），建议随 npm 包同步。
- 建议：D3-C1 清理轮询窗口由 150s 延长至 600s；D10-3 聚合应在全部 EXP-E 执行后运行（本次已修正后 PASS 92.9%）。
- 阻塞：9 项 BLOCKED 均为真·外部依赖（CTS 未启、OBS 公共策略、沙箱实名、RDS 权限、代金券下线、真实 LLM 会话），解除条件见第五节。
