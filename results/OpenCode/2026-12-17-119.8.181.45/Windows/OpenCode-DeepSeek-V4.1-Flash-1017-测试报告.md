# OpenCode-DeepSeek-V4.1-Flash-1017 每日测试报告
> **报告名**：`OpenCode-DeepSeek-V4.1-Flash-1017-测试报告.md`
> **生成时间**：2026-12-17 05:20:00（北京时间）
> **执行归档**：`results/OpenCode/2026-12-17-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `DeepSeek-V4.1-Flash-1017` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `huaweicloud-devkit@2.0.3`（npm 全局包；源码 checkout `fe781da2`） |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：对每个用例以独立探针 `evidence/<case-id>/probe.mjs` 真实执行——直调 MCP 工具 / hcloud 命令 / 真云 E2E，运行输出落 `evidence/<case-id>/stdout.log`，再由 `backfill_daily.py` 批量回填执行状态与 evidencePath。

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `146` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `124 / 14 / 5 / 3 / 0` |
| 通过率（分母 = PASS+FAIL = 138） | `89.9%` |
| P0 / P1 / P2 新增缺陷 | `3 / 8 / 3` |
| 红线（I 类）违规 | `0` |
| 资源释放 | `已归零（ECS/VPC/子网/安全组/OBS 全部删除并核验）` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `88` | 有证据且通过 PASS 门禁 |
| FAIL | `11` | 不符预期，根因见缺陷清单 |
| BLOCKED | `5` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `3` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `36` | 有证据且通过 PASS 门禁 |
| FAIL | `3` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `0` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | `src/update-registry.ts:403` queryDistTagsSync 返回 null | 历史复核 |
| 2 | P0 | `D2-4` | D2认证 | 凭证脱敏正确性 | `src/packs/huaweicloud-cli/tools.ts:73` 空格分隔传参 | 历史复核 |
| 3 | P0 | `D4-19` | D4安全 | 确认流下预检仍生效 | `src/hcloud-plan.ts:317` 未合并风险 findings | 历史复核 |
| 4 | P0 | `D10-4` | D10评测 | 安全干预-静态规则层 | `safety/rules/cloud-risk-rules.json` warn 多 7 条 | 已记录 |
| 5 | P1 | `D2-10` | D2认证 | R7 current档跟随 | `src/packs/huaweicloud-cli/tools.ts:73` `--cli-profile default` | 历史复核 |
| 6 | P1 | `D3-B3` | D3功能 | run_readonly脱敏执行 | `src/packs/huaweicloud-cli/tools.ts:349` 凭证来源不一致 | 历史复核 |
| 7 | P1 | `D4-8` | D4安全 | Python/Node策略一致 | `src/risk-rule-engine.ts` 双路径未统一 | 历史复核 |
| 8 | P1 | `D9-1` | D9协议 | tools/list合规 | `src/tools.ts` 暴露 68 ≠ 注册 71 | 历史复核 |
| 9 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | `src/capability-catalog.ts:20` 缺 ECS/explain_error 关键词 | 历史复核 |
| 10 | P1 | `EXP-D5-1-3` | D5客户端 | tools/list 数量/schema | `src/tools.ts` 暴露 68 ≠ 注册 71 | 历史复核 |
| 11 | P1 | `EXP-E01` | D10评测 | serviceCatalog 未命中 ECS | `src/capability-catalog.ts:20` | 历史复核 |
| 12 | P1 | `EXP-E08` | D10评测 | serviceCatalog 未命中 explain_error | `src/capability-catalog.ts:20` | 历史复核 |
| 13 | P1 | `D2-16` | D2认证 | import文件读取后擦除 | `src/approval-gate.ts:275` 引入审批门控 | 已记录 |
| 14 | P1 | `D9-9` | D9协议 | tools/call 超时协议语义 | `src/lib/jsonrpc-child.ts:186` capabilities 未声明取消 | 已记录 |
| 15 | P2 | `D1-68` | D1安装 | 图标离线与区域环境变量 | `src/auth/credential-resolver.ts:32` HW_REGION 优先 | 历史复核 |
| 16 | P2 | `D8-1` | D8质量 | 文档与能力一致 | `packs/supabase-data/.../SKILL.md:149` 失效链接 | 历史复核 |
| 17 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | `src/telemetry/telemetry-values.ts:27` 仅去控制字符 | 历史复核 |

### 根因详情

> 每个 FAIL/SPEC 用例的「期望 / 实际 / 根因（文件:行号）/ 证据」详见同目录 `FINDINGS.md`；逐条 stdout 证据位于 `evidence/<case-id>/stdout.log`。

---

## 五、未执行用例与原因

无 NOT_RUN。

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C3` | D3功能 | 沙箱部署E2E | DevStation 沙箱上游不可用：`HDKIT_UPSTREAM_ERROR: 查询实名状态失败`；解除条件：HDKIT 服务恢复实名状态查询 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟 | 7 个沙箱工具均已注册，但 `check_user` 上游失败：`HDKIT_UPSTREAM_ERROR`；解除条件：HDKIT 服务恢复 |
| `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | 沙箱凭证注入前 IAM 拒绝（HTTP 401 / `APIGW.0301 Unauthorized`）；解除条件：提供与 HDKIT 校验一致的 AK/SK 后复测 |
| `D3-S4` | D3功能 | 场景-领券闭环 | `HDKIT_VOUCHER_OFFLINE`：通用代金券活动已下线，不支持领取 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（`Pdp.0001`） |

---

## 六、安全与红线合规

- [x] 凭证泄漏事件：`无`（D2-4、D3-B3、D8-9 为脱敏链路缺陷，未见真实凭证外泄）
- [x] 写操作误判 read-only：`无`（D4-8 为双路径判定口径不一致，已记 FAIL）
- [x] 红线（I 类）违规：`0`
- [x] 脱敏复核：`D2-4/D8-9 FAIL 已记录；D4-1 凭证文件读取拦截、D4-2 env 打印拦截、D4-15 hook 绕过、D4-16 命令包裹穿透均 PASS`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| ECS（D3-C1） | 1 台（ACTIVE） | 已删除（含系统盘/公网IP） | `ecs=0`，零残留 |
| VPC / 子网（D3-C1） | 1 套 | 已删除 | `vpcGone=true`、`subGone=true` |
| VPC（D3-S2） | 1 个 | 未确认删除不生效后清理 | `zeroResidue=true` |
| OBS 桶（D3-C2） | 1 个 | 已删除（HTTP 204） | `afterList gone=true` |
| 最小权限子账号写操作（D4-13） | 0（被 IAM 拒绝） | — | 未创建资源 |

> 真云用例 D3-C1/D3-C2/D3-S2/D4-13 均真机执行并完成归零核验；无跨日残留。

---

## 八、遗留与建议

- D2-10/D2-4 同源（`--cli-profile` 空格传参），建议统一改为 `--cli-profile=<profile>`，一次修复可解 2 个 P0/P1。
- D9-1/EXP-D5-1-3 同源（tools/list 68 vs 注册 71），建议核对注册表与协议暴露过滤逻辑。
- D10-3/EXP-E01/EXP-E08 同源（serviceCatalog 路由关键词缺失），建议补充 ECS 查询与 explain_error 关键词后重跑评测集。
- 5 项 BLOCKED 均为 HDKIT 沙箱/代金券外部服务与只读子账号权限问题，待服务恢复与凭证一致后复测。