# OpenCode-deepseek-v4-pro-0813 每日测试报告
> **报告名**：`OpenCode-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-12-01 05:12:36（北京时间）
> **执行归档**：`results/OpenCode/2026-12-01-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux`（aarch64） |
| 被测版本（SUT） | `2.0.1-next.2 (gitHead 3e642652)` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：源码级探针（.mjs 直调 npm 全局包 `huaweicloud-devkit@2.0.1-next.2` 编译产物 `plugins/huaweicloud-core/dist/*.js`，含 tools 工具层、risk-rule-engine/safety-policy 安全层、auth/reconcile/credentials 认证层、update-check 升级层、telemetry 遥测层、mcp-protocol/mcp-stdio-transport 协议层）+ MCP 协议真机（spawn `mcp-server.mjs` 收发 JSON-RPC）+ 真云 E2E（hcloud 建删 VPC/子网/安全组/OBS，测后归零）+ 沙箱真机（connect 经审批门 approvedByUser:true 重试）。vendor gate 通过注入合法 `vendorConfirmed` 文案、审批门通过 ask 态 `approvedByUser:true` 完成确认后实测。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `134 / 5 / 5 / 1 / 1` |
| 通过率（分母 = PASS+FAIL = 139） | `96.4%` |
| P0 / P1 / P2 新增缺陷 | `3 / 1 / 1` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部归零`（VPC/子网/安全组/OBS 桶均建删归零；ECS 未下单成功） |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `96` | 有证据且通过 PASS 门禁 |
| FAIL | `4` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `1` | 契约漂移 |
| NOT_RUN | `1` | 未执行 |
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
| 1 | P0 | `D4-16` | D4安全 | 命令包裹穿透 | `risk-rule-engine.js:200` | 历史问题（见 HISTORY_LINKS.md） |
| 2 | P0 | `D4-21` | D4安全 | hook_check_artifacts 具名回归（HCL/IaC broad IAM 降级 warn） | `safety/rules/cloud-risk-rules.json:289` | 历史问题（见 HISTORY_LINKS.md） |
| 3 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | `mcp-stdio-transport.js:168` | 历史问题（见 HISTORY_LINKS.md） |
| 4 | P1 | `EXP-E01` | D10评测 | service_catalog「查询云主机」路由 MISS | `capability-catalog.js:391` | 历史问题（见 HISTORY_LINKS.md） |
| 5 | P2 | `D8-9` | D8质量 | 遥测值 sanitizeValue 不脱敏 AK/SK/token | `telemetry/telemetry-values.js:21` | 历史问题（见 HISTORY_LINKS.md） |
| 6 | P2 | `D1-68` | D1安装 | region 取值优先级与契约相反（SPEC-MISMATCH） | `auth/credential-resolver.js:20` | 历史问题（见 HISTORY_LINKS.md） |

### 根因详情

六项缺陷均为历史缺陷复现（`2.0.1-next.2` 未修复），已查重（历史合并单 #1158 等），不重复开单，关联清单见 `HISTORY_LINKS.md`，逐条根因见 `FINDINGS.md`：

1. **D4-16（P0）** `sh -c` 包裹内层凭证 dump 未拦截 —— `risk-rule-engine.js:200` `evaluateCommandRisk` 未对 shell 包裹解壳，`sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"` 返回 `allow`。
2. **D4-21（P0）** HCL broad IAM（`actions=["*"]`）制品降级 warn —— `cloud-risk-rules.json:289` `hwc-iam-admin-policy`（deny）仅匹配 JSON 形态。
3. **D9-12（P0）** 未 initialize 先 tools/list 不拒绝 —— `mcp-stdio-transport.js:168` 仅 `initialize` 有显式状态门。
4. **EXP-E01（P1）** 「查云主机」路由 MISS —— `capability-catalog.js:391` 关键词未覆盖「云主机」，落兜底 help 文本。
5. **D8-9（P2）** `sanitizeValue` 不脱敏 —— `telemetry/telemetry-values.js:21` 未接入 `safety/redact.js`。
6. **D1-68（P2·SPEC-MISMATCH）** region 优先级契约相反 —— `credential-resolver.js:20` `HW_REGION` 优先于 `HUAWEICLOUD_REGION`。

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | 【调归属】Windows 专属用例(OS 列标注专属)，本机为 Linux，不适用；Linux 侧由展开级 EXP-NR3 代表覆盖 |

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C1` | D3功能 | ECS生命周期E2E | ECS CreateServers 订单提交被 billing 拒绝：Ecs.0707 "Can not find product"（账号 BSS 产品目录无该镜像产品映射，按需订单无法创建）。已实测 VPC/子网/安全组创建→删除→归零 全部成功，ECS 到达订单提交层。解除条件：账号开通 ECS 购买产品/开启按需计费（补环境·billing 产品配额） |
| `D3-C3` | D3功能 | 沙箱部署E2E | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，无法完成部署 E2E。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），{"ok":false,"pending":true,"retryAfter":"30s","retryAfterMs":30000,"code":"HDKIT_UPSTREAM_ERROR","message":"HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid [trace: f249a3802f3449ae8108ffdcaf1c0ad9]","hint":"The sandbox instance may alr |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，7 个隐式工具中依赖 workspace 的 credentials/upload_file/exec_one_shot/deploy_check/close_session 无法执行。已实测审批门可透传=true、check_user={"realnameVerified":true,"agreementSigned":true}（realnameVerified=true）、sign_agreement 走 ASK_CONFIRMATION_REQUIRED。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid [trace: 0ea127786abc4ea59f87280e2168c281] |
| `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | 跨区域 ap-southeast-3 不在账号项目范围（账号 project 仅 cn-north-4）——ECS 只读返回 Common.0013（region 与 tk 项目不符）、EIP 创建返回 VPC.0501，无法建删跨区资源。已实测通过项：list_regions 含 ap-southeast-3=true、plan_cli_command 含 --cli-region=true。解除条件：账号开通 ap-southeast-3 项目/region 权限（补环境·真云多region权限） |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，无法预览出 URL。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），connect.status=undefined code=HDKIT_UPSTREAM_ERROR ws=false || {"ok":false,"pending":true,"retryAfter":"30s","retryAfterMs":30000,"code":"HDKIT_UPSTREAM_ERROR","message":"HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`0`（D4-1/D4-2/D4-3/D4-4 拦截均实测 deny；探针输出未含明文 AK/SK）
- [x] 写操作误判 read-only：`0`（D4-4/D4-18/D4-19/D4-20 审批门实测 ASK_CONFIRMATION_REQUIRED、拒绝后零操作）
- [x] 红线（I 类）违规：`0`（无未授权真云写操作；测后归零）
- [x] 脱敏复核：D8-9 sanitizeValue 不脱敏 → 记为 P2 缺陷（非本次新增泄漏事件）；其余脱敏用例 PASS

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS | 订单提交被 billing 拒绝（Ecs.0707），未创建 | — | 无残留（未下单成功） |
| VPC / 子网 / 安全组 | 创建成功（D3-C1 前置） | 删除成功 | 归零验证通过 |
| OBS 桶 | 创建成功（D3-C2 / D3-C13） | 删除成功 | 归零验证通过 |

> 真云用例均真机执行：ECS CreateServers 到达订单提交层被 billing 拒绝（无按需计费产品映射，属补环境阻塞）；VPC/子网/安全组/OBS 桶均「创建 → 测后删除 → 归零」，只删本次创建资源，无残留。

---

## 八、遗留与建议

- D1-68（SPEC-MISMATCH）：需裁决 region 优先级契约（`HUAWEICLOUD_REGION` vs `HW_REGION`）或回归用例，历史遗留。
- 六项 FAIL/SPEC 均为历史缺陷复现（`2.0.1-next.2` 未修复），建议维护者跟进历史合并单 #1158 等。
- BLOCKED 用例为真云/沙箱上游环境阻塞（ECS billing 产品配额、沙箱编排 upstream error、跨 region 项目范围），解除条件已逐条写入 blockedReason，待环境恢复后补测。
