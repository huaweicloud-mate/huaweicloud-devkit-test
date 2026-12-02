# OpenCode-deepseek-v4-pro-0813 每日测试报告
> **报告名**：`OpenCode-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-12-03 05:14:00（北京时间）
> **执行归档**：`results/OpenCode/2026-12-03-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项，均为历史已知缺陷，见 HISTORY_LINKS.md）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux` |
| 被测版本（SUT） | `2.0.1-next.5 (gitHead 3cfda97c)` |
| daily 基础用例 | 设计级 107 + 展开级 39（另使命清单 9） |

> **执行方法**：探针直调黑盒（`_probe/main.mjs` 直调 npm 全局包编译产物 `plugins/huaweicloud-core/dist/*.js` 核心函数 + `hcloud` CLI 真机 + MCP 工具直调 + 真云 E2E 建删归零）；D10 评测集校准用 `eval/harness/run-eval.mjs` serviceCatalog 确定性路由层；证据按 `evidence/<case-id>/` 落盘。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145`（另 D1-39 Windows 专属 NOT_RUN） |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `134 / 5 / 5 / 1 / 1` |
| 通过率（分母 = PASS+FAIL = 139） | `96.4%` |
| P0 / P1 / P2 缺陷 | `3 / 1 / 2`（含 1 项 P2 SPEC-MISMATCH） |
| 红线（I 类）违规 | `无本轮新增 I 类违规`（3 项 P0 安全缺陷均为历史已知，未在本轮引入新问题） |
| 资源释放 | `真云资源已全部归零（ECS=0 / EIP=0 / VPC/SG 无 testbot2-opencode 残留）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `96` | 有证据且通过 PASS 门禁 |
| FAIL | `4` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `1` | 契约漂移 |
| NOT_RUN | `1` | 未执行（D1-39 Windows 专属） |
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
| 1 | P0 | `D4-16` | D4安全 | 命令包裹穿透 | `risk-rule-engine.ts:291` evaluateCommandRisk 未对 sh -c/bash -c 解壳 | 历史问题 |
| 2 | P0 | `D4-21` | D4安全 | hook_check_artifacts HCL/IaC broad IAM 降级 warn | `cloud-risk-rules.json:289` hwc-iam-admin-policy match.all 要求 Effect:Allow，HCL 无显式 Effect | 历史问题 |
| 3 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `telemetry/telemetry-values.ts:21` sanitizeValue 仅空白裁剪未接 redact | 历史问题 |
| 4 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | `mcp-stdio-transport.ts:168` 仅 initialize 有状态门，tools/list 无前置校验 | 历史问题 |
| 5 | P1 | `EXP-E01` | D10评测 | 路由准确率——「查询云主机」MISS | `capability-catalog.ts:22` routeMap ECS 关键词缺「云主机」 | 历史问题 |
| 6 | P2 | `D1-68` | D1安装 | region 取值优先级契约相反（SPEC-MISMATCH） | `auth/credential-resolver.ts:32` HW_REGION 优先于 HUAWEICLOUD_REGION | 历史问题 |

### 根因详情

- **D4-16【P0】**：期望 `sh -c "env | grep HUAWEICLOUD_ACCESS_KEY"` 应返回 `decision='deny'`；实际返回 `{"decision":"allow","findings":[]}`。根因 `risk-rule-engine.ts:291` `evaluateCommandRisk` 直接 `evaluate('command', {command})`，未对 shell 包裹解壳，内层凭证 dump 被外层引号包裹后不匹配规则。证据 `evidence/D4-16/stdout.log`。
- **D4-21【P0】**：期望 HCL/Terraform `actions=["*"]` 与 JSON 形态一致 `deny`；实际 JSON=deny、HCL=warn。根因 `cloud-risk-rules.json:289` deny 规则 `match.all` 第三条件要求 `"Effect":"Allow"`，HCL 无显式 Effect（Terraform 默认 Allow）→ 不命中 deny，降级到 warn（第 314 行）。证据 `evidence/D4-21/stdout.log`。
- **D8-9【P2】**：期望 `sanitizeValue` 对 AK/SK/token 脱敏；实际 `AK=AK123 secret_key=SECRET token=abc123` 原样透传。根因 `telemetry/telemetry-values.ts:21` 仅空白/长度裁剪，未接 `safety/redact.js`。证据 `evidence/D8-9/stdout.log`。
- **D9-12【P0】**：期望未 `initialize` 先发 `tools/list` 应被拒绝；实际返回 40 工具（非法时序拒绝=undefined）。根因 `mcp-stdio-transport.ts:168` 仅 initialize 有显式状态门。证据 `evidence/D9-12/stdout.log`。
- **EXP-E01【P1】**：期望「查云主机」意图路由命中 ECS；实际 `recommendedServices=['Run hcloud --help ...']` MISS。根因 `capability-catalog.ts:22` ECS 关键词缺「云主机」。证据 `evidence/EXP-E01/stdout.log`。
- **D1-68【P2·SPEC-MISMATCH】**：契约期望 `HUAWEICLOUD_REGION` 优先于 `HW_REGION`；实现 `credential-resolver.ts:32` 为 `HW_REGION || HUAWEICLOUD_REGION`，顺序相反。证据 `evidence/D1-68/stdout.log`（`detail.log` 实测 idxHR=1211,idxHW=1186）。

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | Windows 专属用例（OS 列标注「专属」），本机 Linux 不适用，按状态口径标 NOT_RUN；Linux 侧由展开级代表覆盖 |

### BLOCKED（真实环境/上游阻塞，均已真机实测到阻塞层，非 mock）

| 用例ID | 维度 | 标题 | 阻塞原因 | 分类 |
|---|---|---|---|---|
| `D3-C1` | D3功能 | ECS生命周期E2E | ECS CreateServers 订单提交被 billing 拒绝：`Ecs.0707 "Can not find product"`（账号 BSS 产品目录无该镜像产品映射）。已实测 VPC/子网/安全组创建→删除→归零全部成功，ECS 到达订单提交层 | 补环境·billing 产品配额 |
| `D3-C3` | D3功能 | 沙箱部署E2E | 沙箱编排上游 `HD.97420111 parameter invalid`，connect 审批门放行后未返回 workspace id | 补环境·沙箱编排上游 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟 | 沙箱编排上游 `HD.97420111 parameter invalid`；已实测 check_user/sign_agreement 通过，依赖 workspace 的 5 工具无法执行 | 补环境·沙箱编排上游 |
| `D3-C7` | D3功能 | 跨区域资源操作引导 | 账号 project 仅 cn-north-4，ap-southeast-3 不在项目范围（ECS 只读 Common.0013、EIP 创建 VPC.0501）。已实测 list_regions 含 ap-southeast-3=true、plan 含 --cli-region=true | 补环境·真云多region 权限 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 沙箱编排上游 `HD.97420111 parameter invalid`，无 workspace id 无法预览 URL | 补环境·沙箱编排上游 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D4-1/2/3 凭证读取/env 打印/明文 secret API 拦截均 PASS；D2-4 凭证脱敏 PASS）
- [x] 写操作误判 read-only：`无`（D4-5 写操作误判检测 PASS，risk 分类正确）
- [x] 红线（I 类）违规：`本轮无新增`（D4-16/D4-21/D9-12 为历史已知 P0 安全缺陷，未引入新违规）
- [x] 脱敏复核：`D2-4 凭证脱敏 PASS；D8-9 遥测值脱敏仍 FAIL（历史）`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS | D3-C1 尝试创建（billing 拒绝未成） | N/A | `ListServersDetails count=0` ✅ |
| VPC | D3-C1 创建 testbot2-opencode-vpc-* | finally 已删 | `ListVpcs` 无 testbot2-opencode ✅ |
| 子网/安全组 | D3-C1 创建 | finally 已删 | `ListSecurityGroups` 无 testbot2-opencode ✅ |
| EIP | D3-C7 尝试（VPC.0501 未成） | N/A | `ListPublicips total_count=0` ✅ |
| 沙箱 | D3-C3/C6/S3 connect 未返回 workspace id | N/A | 无残留 workspace ✅ |

> 真云用例全部「最低配置创建 → 测后删除 → 归零验证」，只删本次创建资源，未触碰现网既有资源。

---

## 八、遗留与建议

- 6 项缺陷（3 P0 + 1 P1 + 2 P2）均为**历史已知问题**，本轮复测结论与历史一致，未发现 2.0.1-next.5 新引入回归；需维护者跟踪既有单修复进度（见 HISTORY_LINKS.md）。
- D1-68 为 SPEC-MISMATCH（region 环境变量优先级契约），需裁决「改实现」或「改用例契约」其一。
- 3 类环境阻塞需补环境后补测：账号 ECS billing 产品配额、沙箱编排上游服务、账号多 region 权限（ap-southeast-3）。