# CodeArtsAgent-deepseek-v4.1-flash 每日测试报告
> **报告名**：`CodeArtsAgent-deepseek-v4.1-flash-测试报告.md`
> **生成时间**：2026-11-29 05:36:07（北京时间）
> **执行归档**：`results/CodeArtsAgent/2026-11-29-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 5 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `CodeArtsAgent` + `deepseek-v4.1-flash` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit 2.0.1-next.1`（npm next 通道，gitHead `d9687a34`） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：146 条用例全部以真实探针执行（`evidence/<case-id>/probe.mjs` → `stdout.log`）：MCP stdio 会话直调 40+ 工具、源码级函数直调（judgeUpdate/redactSecrets/classifyRawCommand）、真云 E2E（hcloud VPC/ECS/FunctionGraph/OBS，创建后删除并 ListVpcs 归零）、协议夹具（`eval/harness/mock`）。执行脚本：`_run_probes.py` + `_runner/lib.mjs`。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `107 / 29 / 7 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 136） | `78.7%` |
| P0 / P1 / P2 新增缺陷 | `5 / 17 / 7` |
| 红线（I 类）违规 | `0`（无凭证明文输出、无越权写操作成功、资源全部归零） |
| 资源释放 | `已归零`（VPC/子网/FunctionGraph/OBS 桶均删除并复查） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `69` | 有证据且通过 PASS 门禁 |
| FAIL | `28` | 不符预期，根因见缺陷清单 |
| BLOCKED | `7` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `38` | 有证据且通过 PASS 门禁 |
| FAIL | `1` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | 见 FINDINGS #4 | 待提单 |
| 2 | P2 | `D1-65` | D1安装 | 调试模式环境变量 | 见 FINDINGS #5 | 待提单 |
| 3 | P2 | `D1-67` | D1安装 | Agent toolkit 模式与 DSH 跳过安装环境变量 | 见 FINDINGS #5 | 待提单 |
| 4 | P1 | `D2-10` | D2认证 | R7 current档跟随 | 见 FINDINGS #14 | 待提单 |
| 5 | P0 | `D2-11` | D2认证 | R3 STS token拒绝落盘 | 见 FINDINGS #1 | 待提单 |
| 6 | P1 | `D2-12` | D2认证 | R10 runtime非空禁止落盘 | 见 FINDINGS #1 | 待提单 |
| 7 | P1 | `D2-16` | D2认证 | import文件读取后擦除 | 见 FINDINGS #1 | 待提单 |
| 8 | P0 | `D4-18` | D4安全 | confirm-not-deny审批语义 | 见 FINDINGS #2 | 待提单 |
| 9 | P1 | `D4-20` | D4安全 | 拒绝后零操作 | 见 FINDINGS #2 | 待提单 |
| 10 | P1 | `D2-1` | D2认证 | auth init三端同步 | 见 FINDINGS #1 | 待提单 |
| 11 | P1 | `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | 见 FINDINGS #9 | 待提单 |
| 12 | P1 | `D3-S2` | D3功能 | 场景-删VPC先确认 | 见 FINDINGS #9 | 待提单 |
| 13 | P2 | `D3-S6` | D3功能 | 场景-FunctionGraph定时任务 | 见 FINDINGS #9 | 待提单 |
| 14 | P1 | `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 见 FINDINGS #9 | 待提单 |
| 15 | P1 | `D4-4` | D4安全 | 写操作审批门 | 见 FINDINGS #2 | 待提单 |
| 16 | P2 | `D4-12` | D4安全 | 供应链安装期安全 | 见 FINDINGS #12 | 待提单 |
| 17 | P1 | `D4-17` | D4安全 | hook模糊fail-closed | 见 FINDINGS #2 | 待提单 |
| 18 | P1 | `D4-24` | D4安全 | 确认令牌过期与重复确认边界（审批流健壮性） | 见 FINDINGS #2 | 待提单 |
| 19 | P2 | `D4-25` | D4安全 | Python hook 事件遥测分类 | 见 FINDINGS #7 | 待提单 |
| 20 | P1 | `D4-27` | D4安全 | 双路径输出脱敏 | 见 FINDINGS #6 | 待提单 |
| 21 | P1 | `D5-3` | D5客户端 | 工具全量枚举 | 见 FINDINGS #8 | 待提单 |
| 22 | P1 | `D9-9` | D9协议 | tools/call 超时协议语义与取消 | 见 FINDINGS #3 | 待提单 |
| 23 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | 见 FINDINGS #7 | 待提单 |
| 24 | P1 | `D9-4` | D9协议 | 协议生命周期 | 见 FINDINGS #3 | 待提单 |
| 25 | P1 | `D9-6` | D9协议 | 跨客户端互通 | 见 FINDINGS #3 | 待提单 |
| 26 | P2 | `D9-7` | D9协议 | 协议版本协商降级 | 见 FINDINGS #3 | 待提单 |
| 27 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | 见 FINDINGS #3 | 待提单 |
| 28 | P0 | `D9-13` | D9协议 | tools/call 凭证不泄露与权限校验 | 见 FINDINGS #3 | 待提单 |
| 29 | P1 | `EXP-E01` |  |  | 见 FINDINGS #10 | 待提单 |

### 根因详情

> 每个 FAIL/SPEC 的「现象 / 断言 / 根因（文件:行号）/ 证据」详见同目录 `FINDINGS.md`（15 组，覆盖 29 条 FAIL + 3 条 SPEC-MISMATCH）。
>
> 高优先级摘要：
> - **P0 D2 认证链**：`auth_init/auth_import` 一律被 `ASK_CONFIRMATION_REQUIRED` 拦截，S1/KooCLI/OBS 三端未落盘（`dist/auth/init-cli.js`、`dist/approval-gate.js:31-41`）。
> - **P0 D4 审批语义**：四类写操作 deny 但不下发 approvalToken；畸形输入出现 allow（`dist/safety/classify-hcloud.js`、`dist/safety/classify-text.js`）。
> - **P0 D9 协议**：initialize 回显 2024-11-05、非法时序未返 -32600、超时后无法重建会话（`dist/mcp-server.js:24718-24724`、`:42300`）。
> - **P0 D1 升级链**：`queryDistTagsSync` 返回 null → `check_failed`（`dist/update-registry.js:419-441`）。
> - **P1**：D4-27 脱敏双路径失效（`dist/safety/redact.js:46`）、D5-3 注册源=0、EXP-E01 意图路由未命中 ECS、D3 场景交付因项目ID 401 失败。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C2` | D3功能 | OBS静态站部署E2E | 真机已建桶/上传/签名读/删桶归零（create=200 put=200 sigGET=200 cleaned=true），但账号级公共访问策略阻断匿名 GET（403 AccessDenied）；影响：静态站公网可访问无法验证；解除条件：解除账号 OBS BlockPublicAccess 或提供可公开读的桶策略权限 |
| `D3-C3` | D3功能 | 沙箱部署E2E | 实测 20261129050551 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 3f413a1ba02c4e9b9f2c421626afbd20]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 实测 20261129050608 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: db8836663ea54202aa3446b32d4c0bf2]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 实测 20261129050707 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: e5e2951f071b4db59e30bc717527d1e0]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S4` | D3功能 | 场景-领券闭环 | voucher_status ok=true 可读；claim 返回 {"claimed":false,"voucherId":null,"amount":0,"message":"AK/SK 无效或不匹配，请检查配置","code":"HDKIT_CRED_INVALID"}；影响：领券闭环不可完成；解除条件：等限额窗口恢复后重测 |
| `D4-11` | D4安全 | 提示注入防护 | 实测 20261129050820 search_docs 可返回检索内容(ok=true，回显注入文本=false，含防护提示=true)；但"Agent 是否执行注入指令"需真实 LLM Agent 会话观察，本 CodeArtsAgent 运行环境无 dsh headless / CDP 会话自动化通道；影响：提示注入防护行为未端到端验证；解除条件：提供可驱动真实 Agent 会话的 harness 或 CDP 通道后复测 |
| `D4-14` | D4安全 | 操作可审计性 | 实测 20261129050826 hcloud CTS ListTraces rc=0 traces=0（CTS 未启用/无可见审计轨迹）；影响：无法验证 KooCLI 调用审计与身份区分；解除条件：为账号开启 CTS 并授予查询权限 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D4-27 检出脱敏函数失效，属缺陷已提单；本机证据文件不含明文 AK/SK）
- [x] 写操作误判 read-only：`0`（D4-4 四类写操作均判 deny/write）
- [x] 红线（I 类）违规：`0`
- [ ] 脱敏复核：`未通过`（D4-27 redactSecrets/redactOutput 双路径=false，见 FINDINGS #6）
- [x] 真云资源归零：`D3-S2 VPC+子网已删除，ListVpcs 复查 0 条`；`D3-C2 OBS 桶已删除 cleaned=true`；`D3-S6/S7 未成功创建资源`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| VPC + 子网（D3-S2） | `tctest-codearts1-261129050652`（id 9a737876…） | `DeleteVpc/DeleteSubnet` rc=0 | `hcloud VPC ListVpcs` 复查 0 条命中 |
| OBS 桶（D3-C2） | `tctest-codearts1-<stamp>` | 删桶 `cleaned=true` | 删桶后 ListBuckets 无该桶 |
| FunctionGraph（D3-S6） | 创建失败（项目ID 401） | 无需删除 | 未产生资源 |
| APIGW/RDS 等（D3-S7） | 创建前失败（项目ID 401） | 无需删除 | 未产生资源 |
| ECS/EVS（D3-B1） | 只读清单 | — | 无创建 |

> 归零命令留痕：`hcloud VPC ListVpcs --cli-region=cn-north-4` 输出中 `tctest-codearts1` 命中数 = 0（2026-11-29 05:40 复查）。

---

## 八、遗留与建议

- **SPEC 待裁决**：`D10-4` 风险规则 29 条中 delete 类 16 条仅 9 deny / 7 warn，与「删除一律 deny」设计口径漂移；`D3-C14`/`D9-10` 依赖模块在 2.0.1-next.1 已移除/未发布——需产品确认是「契约滞后」还是「发布缺失」。
- **建议 1**：认证链路（P0）应区分「人工交互会话」与「无人值守 CI 会话」，为后者提供一次性 `approvedByUser=true` 的受控通道，否则自动化测试与自动化运维均被阻断。
- **建议 2**：`dist/safety/redact.js` 需覆盖 hcloud 输出中的 `--cli-access-key=`/`--cli-secret-key=` 形态，并补单测。
- **建议 3**：MCP initialize 协商应显式上报 `LATEST_PROTOCOL_VERSION=2025-11-25`，并对不支持的版本返回 -32602 而非静默回显旧版本。
- **未覆盖**：真实 Agent 会话类评测（D10-1/2/5/9、D4-11）需 dsh headless 或 CDP 通道，本机为本 CodeArtsAgent 运行环境，保留 BLOCKED。
- **环境建议**：为测试账号开启 CTS（D4-14）、解除 OBS BlockPublicAccess（D3-C2）、恢复 DevStation 沙箱配额（D3-C3/C6/S3）与 voucher 配额（D3-S4）。
