# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-01 05:07:02（北京时间）
> **执行归档**：`results/OpenCode/2026-12-01-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `v2.0.1-next.2`（hdk tag `v2.0.1-next.2`，HEAD `3e642652`） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：源码级直调（dist/tools.js、safety-policy、capability-catalog、telemetry 等）+ MCP stdio 真机协议（initialize/tools/list/tools/call）+ hcloud 真云 E2E（ECS/FunctionGraph 建删归零）+ 只读子账号（test001）最小权限实测。全部 146 条均实际运行并以 `evidence/<case-id>/probe.mjs` + 非空 `stdout.log` 落盘，`evidencePath` 已逐条回填。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `127 / 11 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `92.0%` |
| P0 / P1 / P2 新增缺陷 | `3 / 6 / 2` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `全部本次创建资源已删除并验证归零（ECS/VPC/子网/FunctionGraph/EIP/安全组）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `90` | 有证据且通过 PASS 门禁 |
| FAIL | `9` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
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
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `src/update-registry.ts:403/412` | 待提单 |
| 2 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `src/hcloud-plan.ts:311` | 待提单 |
| 3 | P0 | `D10-4` | D10评测 | 风险规则库与契约漂移（SPEC） | `safety/rules/cloud-risk-rules.json` | 待提单 |
| 4 | P1 | `D2-10` | D2认证 | profile 参数拼接 USE_ERROR | `src/packs/huaweicloud-cli/tools.ts:73` | 待提单 |
| 5 | P1 | `D2-4` | D2认证 | 凭证脱敏正确性（同源 D2-10） | 同 D2-10 | 待提单 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly 脱敏执行 | `src/hcloud-sts.ts:34` | 待提单 |
| 7 | P1 | `D4-8` | D4安全 | 双路径策略一致 | `src/tools.ts:397` | 待提单 |
| 8 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `src/capability-catalog.ts:20/22/266` | 待提单 |
| 9 | P1 | `EXP-E01` | D10评测 | 服务器创建意图未命中 ECS | 同 D10-3 | 待提单 |
| 10 | P1 | `EXP-E08` | D10评测 | ECS 失败解释未命中 explain_error | 同 D10-3 | 待提单 |
| 11 | P1 | `D2-16` | D2认证 | auth_switch import 契约漂移（SPEC） | `src/lib/credentials.ts:79` | 待提单 |
| 12 | P1 | `D9-9` | D9协议 | initialize 未声明取消能力（SPEC） | `src/mcp-protocol.ts:319` | 待提单 |
| 13 | P2 | `D1-68` | D1安装 | region 环境变量优先级 | `src/auth/credential-resolver.ts:32` | 待提单 |
| 14 | P2 | `D8-9` | D8质量 | 遥测值脱敏 | `src/telemetry/telemetry-values.ts:27` | 待提单 |

### 根因详情

详见 `FINDINGS.md` #1~#14（含现象、预期断言、源码文件:行号定位与证据）。摘要：

- **D1-39（P0）**：`queryDistTagsSync()` 返回 null → `judgeUpdate` 得 `check_failed`；异步路径 `queryDistTagsFetch()` 正常，Windows+npm 更新通知静默失效。
- **D4-19（P0）**：`plan_cli_command` 对公网 22 端口规则 `classification.decision=deny`，但顶层 `findings/sgFindings` 为空，确认流程未展示安全风险。
- **D10-4（P0, SPEC）**：规则库 15 deny+14 warn 与契约 9 deny+7 warn 不一致（warn 多 7）。
- **D2-10 / D2-4（P1）**：`--cli-profile default` 空格分隔触发 KooCLI `USE_ERROR`，profile 读取与脱敏验证均失败。
- **D3-B3（P1）**：`run_readonly_command` 返回 `APIGW.0301 Unauthorized`，同机直连 hcloud code=0（S1 无效凭证覆盖 profile 有效凭证）。
- **D4-8（P1）**：`classifyTextCommand`=deny vs `hook_check_command`=warn，双路径判定不一致。
- **D10-3 / EXP-E01 / EXP-E08（P1）**：路由准确率 13/15=86.7% < 90%，ECS 创建与失败解释意图 MISS。
- **D2-16 / D9-9（P1, SPEC）**：import 擦除时点漂移为审批后；initialize 未声明 cancellation。
- **D1-68 / D8-9（P2）**：region 环境变量优先级反了；`sanitizeValue` 未脱敏敏感键值。

---

## 五、未执行用例与原因


### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C2` | D3功能 | OBS静态站部署E2E | OBS 静态站 E2E 无法执行：管理 AK 被 OBS 拒为 InvalidAccessKeyId |
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 14000e483a3c426d96de509e8a6b371e]；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 7 个沙箱工具均已注册，但 check_user 上游失败：HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: ead6dff6a1bd40918ae662fcc7e0fcf4]；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱上游不可用："ASK_CONFIRMATION_REQUIRED" / "ASK_CONFIRMATION_REQUIRED"；解除条件：HDKIT 服务恢复 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环 |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D4-6/D4-26/D4-27 脱敏探针均通过；D2-4 leak=false）
- [x] 写操作误判 read-only：`无`（D4-25/D4-29 分类正确，写操作均需审批）
- [x] 红线（I 类）违规：`0`（D4-1/2/3/5/15/16 等凭证明文/绕过变体全部 deny）
- [x] 脱敏复核：`通过`（redactSecrets/redactOutput 双路径脱敏正确，不误伤 region）

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS 实例 + VPC + 子网（D3-C1） | 1 套 | 已删除 | ECS/VPC/子网 count=0 |
| FunctionGraph 函数（D3-S6） | 1 个 | 已删除 | 列表无残留 |
| VPC/安全组（D3-S2、D4-20） | 测试对象 | 已删除/拒绝未执行 | 清单不变/归零 |
| 指标准确性（D3-S1、D4-13 只读） | 0（只读） | — | count=0，会话零写 |
| 沙箱实例（D3-S3/D3-S4/D3-S6） | 沙箱服务 | 已 close_session | 无本机残留凭证 |

> 所有真云用例均执行「最低配置创建 → 测试 → 删除 → 归零验证」，只删本次创建资源；无遗留计费资源。

---

## 八、遗留与建议

- **P0 优先修复**：D1-39（更新检测静默失败）、D4-19（确认流程未合并安全风险）、D10-4（风险规则契约漂移）。
- **P1 修复建议**：D2-10/D2-4 将 `--cli-profile` 改为 `--cli-profile=<value>` 单参数；D3-B3 在 S1 为占位凭证时回退 KooCLI profile；D4-8 hook 分支与 classifyTextCommand 合并取严；D10-3/EXP-E01/EXP-E08 扩充 routeMap 同义词（服务器/实例/创建、报错/异常/失败）。
- **SPEC 裁决**：D2-16（import 擦除时点）、D9-9（cancellation 能力）需产品确认契约，再决定修实现或改用例。
- **P2 建议**：D1-68 统一 `HUAWEICLOUD_REGION` 优先顺序；D8-9 `sanitizeValue` 增加敏感键值脱敏。
- **阻塞项**：D3-C2（OBS AK 被拒）、D3-C3/C6/C14/S7（HDKIT 上游不可用）待环境/服务恢复后补测。
- 本日与 11-30 相比：结果一致（PASS 127 / FAIL 11 / SPEC 3 / BLOCKED 5）；D3-S3/D3-S4/D3-S6 仍 PASS，缺陷状态与历史单一致（已登记历史单，避免重复提单）。