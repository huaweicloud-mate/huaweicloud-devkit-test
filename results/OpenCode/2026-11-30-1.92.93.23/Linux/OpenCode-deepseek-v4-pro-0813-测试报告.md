# OpenCode-deepseek-v4-pro-0813 每日测试报告
> **报告名**：`OpenCode-deepseek-v4-pro-0813-测试报告.md`
> **生成时间**：2026-11-30 05:07:52（北京时间）
> **执行归档**：`results/OpenCode/2026-11-30-1.92.93.23/Linux/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 3 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `OpenCode` + `deepseek-v4-pro-0813` |
| OS / 架构 | `Linux` |
| 被测版本（SUT） | `2.0.1-next.1` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：TODO: 待 agent 补充（探针直调 / MCP 真机 / 真云 E2E 等）

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `145` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `134 / 5 / 5 / 1 / 1` |
| 通过率（分母 = PASS+FAIL = 139） | `96.4%` |
| P0 / P1 / P2 新增缺陷 | `3 / 1 / 1` |
| 红线（I 类）违规 | `TODO: 待填` |
| 资源释放 | `TODO: 待填` |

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
| 1 | P0 | `D4-16` | D4安全 | 命令包裹穿透 | TODO: 待补根因 | 待提单 |
| 2 | P0 | `D4-21` | D4安全 | hook_check_artifacts 具名回归（代码/IaC/策略制品预检） | TODO: 待补根因 | 待提单 |
| 3 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | TODO: 待补根因 | 待提单 |
| 4 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | TODO: 待补根因 | 待提单 |
| 5 | P1 | `EXP-E01` |  |  | TODO: 待补根因 | 待提单 |

### 根因详情

> TODO: 每个 FAIL 用例的「期望 / 实际 / 根因（文件:行号）/ 证据」需由 agent 依据 evidence/<case-id>/stdout.log 补充。

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D1-39` | D1安装 | Windows 升级检测链可用性 | TODO: 待补原因 |

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C1` | D3功能 | ECS生命周期E2E | ECS CreateServers 订单提交被 billing 拒绝：Ecs.0707 "Can not find product"（账号 BSS 产品目录无该镜像产品映射，按需订单无法创建）。已实测 VPC/子网/安全组创建→删除→归零 全部成功，ECS 到达订单提交层。解除条件：账号开通 ECS 购买产品/开启按需计费（补环境·billing 产品配额） |
| `D3-C3` | D3功能 | 沙箱部署E2E | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，无法完成部署 E2E。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），{"ok":false,"pending":true,"retryAfter":"30s","retryAfterMs":30000,"code":"HDKIT_UPSTREAM_ERROR","message":"HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid [trace: 3472cc358f4d488d96bc2b52f9a408f5]","hint":"The sandbox instance may alr |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，7 个隐式工具中依赖 workspace 的 credentials/upload_file/exec_one_shot/deploy_check/close_session 无法执行。已实测审批门可透传=true、check_user={"realnameVerified":true,"agreementSigned":true}（realnameVerified=true）、sign_agreement 走 ASK_CONFIRMATION_REQUIRED。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid [trace: 7e8c60e5f98648c984b4cc100a9a5ddc] |
| `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | 跨区域 ap-southeast-3 不在账号项目范围（账号 project 仅 cn-north-4）——ECS 只读返回 Common.0013（region 与 tk 项目不符）、EIP 创建返回 VPC.0501，无法建删跨区资源。已实测通过项：list_regions 含 ap-southeast-3=true、plan_cli_command 含 --cli-region=true。解除条件：账号开通 ap-southeast-3 项目/region 权限（补环境·真云多region权限） |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 沙箱编排上游服务异常(HDKIT_UPSTREAM_ERROR HD.97420111 parameter invalid)——connect 经审批门(approvedByUser:true)放行后调用沙箱编排 POST /open-api-public/v2/devenvs 返回 upstream error，未返回 workspace id，无法预览出 URL。解除条件：沙箱编排上游服务恢复可用后复测（补环境·沙箱编排上游），connect.status=undefined code=HDKIT_UPSTREAM_ERROR ws=false || {"ok":false,"pending":true,"retryAfter":"30s","retryAfterMs":30000,"code":"HDKIT_UPSTREAM_ERROR","message":"HDKIT_UPSTREAM_ERROR: 沙箱编排上游调用失败: POST /open-api-public/v2/devenvs upstream error HD.97420111: parameter invalid |

---

## 六、安全与红线合规

- [ ] 凭证泄漏事件：`TODO: 待填`
- [ ] 写操作误判 read-only：`TODO: 待填`
- [ ] 红线（I 类）违规：`TODO: 待填`
- [ ] 脱敏复核：`TODO: 待填`

---

## 七、资源释放

| 资源 | 创建 | 销毁 | 归零验证 |
|---|---|---|---|
| TODO | TODO | TODO | TODO |

> TODO: 真云用例的资源创建/销毁/归零情况由 agent 依据执行过程补充。

---

## 八、遗留与建议

- TODO: 待裁决 SPEC / 未覆盖项 / 修复建议由 agent 补充。
