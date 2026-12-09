# CodeArtsAgent-CodeArtsAgent 每日测试报告
> **报告名**：`CodeArtsAgent-CodeArtsAgent-测试报告.md`
> **生成时间**：2026-12-10 05:02:31（北京时间）
> **执行归档**：`results/CodeArtsAgent/2026-12-09-119.8.181.45/Windows/`
> **被测对象**：huaweicloud-devkit（GitHub `huaweicloud/huaweicloud-devkit`）
> **结论**：`PARTIAL`（有 FAIL 缺陷，P0 5 项）

---

## 一、测试概述

| 项 | 值 |
|---|---|
| 客户端 / Agent | `CodeArtsAgent` + `CodeArtsAgent` |
| OS / 架构 | `Windows` |
| 被测版本（SUT） | `TODO: 待填（npm 包版本 + gitHead）` |
| daily 基础用例 | 设计级 107 / 展开级 39 |

> **执行方法**：TODO: 待 agent 补充（探针直调 / MCP 真机 / 真云 E2E 等）

---

## 二、执行摘要

| 项 | 值 |
|---|---|
| 计划用例（daily） | `146`（设计级 107 + 展开级 39） |
| 已执行 | `111` |
| PASS / FAIL / BLOCKED / SPEC-MISMATCH / NOT_RUN | `69 / 33 / 8 / 1 / 35` |
| 通过率（分母 = PASS+FAIL = 102） | `67.6%` |
| P0 / P1 / P2 新增缺陷 | `5 / 18 / 10` |
| 红线（I 类）违规 | `TODO: 待填` |
| 资源释放 | `TODO: 待填` |

---

## 三、状态汇总

### 3.1 设计级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `64` | 有证据且通过 PASS 门禁 |
| FAIL | `33` | 不符预期，根因见缺陷清单 |
| BLOCKED | `8` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `1` | 契约漂移 |
| NOT_RUN | `1` | 未执行 |
| **合计** | **`107`** | |

### 3.2 展开级

| 状态 | 数量 | 说明 |
|---|---|---|
| PASS | `5` | 有证据且通过 PASS 门禁 |
| FAIL | `0` | 不符预期，根因见缺陷清单 |
| BLOCKED | `0` | 环境/权限/凭证阻塞 |
| SPEC-MISMATCH | `0` | 契约漂移 |
| NOT_RUN | `34` | 未执行 |
| **合计** | **`39`** | |

---

## 四、缺陷清单

| # | 级别 | 用例ID | 维度 | 标题 | 根因（文件:行号） | 状态 |
|---|---|---|---|---|---|---|
| 1 | P0 | `D1-39` | D1安装 | Windows 升级检测链可用性 | TODO: 待补根因 | 待提单 |
| 2 | P2 | `D1-65` | D1安装 | 调试模式环境变量 | TODO: 待补根因 | 待提单 |
| 3 | P2 | `D1-67` | D1安装 | Agent toolkit 模式与 DSH 跳过安装环境变量 | TODO: 待补根因 | 待提单 |
| 4 | P1 | `D2-10` | D2认证 | R7 current档跟随 | TODO: 待补根因 | 待提单 |
| 5 | P0 | `D2-11` | D2认证 | R3 STS token拒绝落盘 | TODO: 待补根因 | 待提单 |
| 6 | P1 | `D2-12` | D2认证 | R10 runtime非空禁止落盘 | TODO: 待补根因 | 待提单 |
| 7 | P1 | `D2-16` | D2认证 | import文件读取后擦除 | TODO: 待补根因 | 待提单 |
| 8 | P0 | `D4-18` | D4安全 | confirm-not-deny审批语义 | TODO: 待补根因 | 待提单 |
| 9 | P1 | `D4-20` | D4安全 | 拒绝后零操作 | TODO: 待补根因 | 待提单 |
| 10 | P1 | `D2-1` | D2认证 | auth init三端同步 | TODO: 待补根因 | 待提单 |
| 11 | P1 | `D3-C7` | D3功能 | 跨区域资源操作引导（区域维度） | TODO: 待补根因 | 待提单 |
| 12 | P2 | `D3-C14` | D3功能 | 沙箱 HDKit 服务参数与 hwlink 凭证 | TODO: 待补根因 | 待提单 |
| 13 | P1 | `D3-S2` | D3功能 | 场景-删VPC先确认 | TODO: 待补根因 | 待提单 |
| 14 | P2 | `D3-S6` | D3功能 | 场景-FunctionGraph定时任务 | TODO: 待补根因 | 待提单 |
| 15 | P1 | `D4-4` | D4安全 | 写操作审批门 | TODO: 待补根因 | 待提单 |
| 16 | P2 | `D4-12` | D4安全 | 供应链安装期安全 | TODO: 待补根因 | 待提单 |
| 17 | P1 | `D4-17` | D4安全 | hook模糊fail-closed | TODO: 待补根因 | 待提单 |
| 18 | P1 | `D4-24` | D4安全 | 确认令牌过期与重复确认边界（审批流健壮性） | TODO: 待补根因 | 待提单 |
| 19 | P2 | `D4-25` | D4安全 | Python hook 事件遥测分类 | TODO: 待补根因 | 待提单 |
| 20 | P1 | `D4-27` | D4安全 | 双路径输出脱敏 | TODO: 待补根因 | 待提单 |
| 21 | P2 | `D4-29` | D4安全 | 分类断言与原始命令分类入口 | TODO: 待补根因 | 待提单 |
| 22 | P1 | `D5-1` | D5客户端 | 清单发现加载 | TODO: 待补根因 | 待提单 |
| 23 | P1 | `D5-3` | D5客户端 | 工具全量枚举 | TODO: 待补根因 | 待提单 |
| 24 | P1 | `D6-4` | D6性能 | 并发调度正确性 | TODO: 待补根因 | 待提单 |
| 25 | P1 | `D9-9` | D9协议 | tools/call 超时协议语义与取消 | TODO: 待补根因 | 待提单 |
| 26 | P2 | `D8-9` | D8质量 | 安装 ID 与遥测值脱敏 | TODO: 待补根因 | 待提单 |
| 27 | P2 | `D8-10` | D8质量 | MCP 配置备份与合并 | TODO: 待补根因 | 待提单 |
| 28 | P1 | `D9-4` | D9协议 | 协议生命周期 | TODO: 待补根因 | 待提单 |
| 29 | P2 | `D9-7` | D9协议 | 协议版本协商降级 | TODO: 待补根因 | 待提单 |
| 30 | P1 | `D9-10` | D9协议 | MCP remote transport（HTTP/WS 远程服务） | TODO: 待补根因 | 待提单 |
| 31 | P0 | `D9-12` | D9协议 | initialize 握手协议安全基线 | TODO: 待补根因 | 待提单 |
| 32 | P0 | `D9-13` | D9协议 | tools/call 凭证不泄露与权限校验 | TODO: 待补根因 | 待提单 |
| 33 | P1 | `D10-3` | D10评测 | 路由准确率+混淆矩阵 | TODO: 待补根因 | 待提单 |

### 根因详情

> TODO: 每个 FAIL 用例的「期望 / 实际 / 根因（文件:行号）/ 证据」需由 agent 依据 evidence/<case-id>/stdout.log 补充。

---

## 五、未执行用例与原因

### NOT_RUN

| 用例ID | 维度 | 标题 | 原因 |
|---|---|---|---|
| `D9-6` | D9协议 | 跨客户端互通 | TODO: 待补原因 |
| `EXP-D5-3-1` |  |  | TODO: 待补原因 |
| `EXP-D5-3-3` |  |  | TODO: 待补原因 |
| `EXP-C4-06` |  |  | TODO: 待补原因 |
| `EXP-C4-07` |  |  | TODO: 待补原因 |
| `EXP-C4-08` |  |  | TODO: 待补原因 |
| `EXP-C4-09` |  |  | TODO: 待补原因 |
| `EXP-C4-10` |  |  | TODO: 待补原因 |
| `EXP-C4-11` |  |  | TODO: 待补原因 |
| `EXP-C4-12` |  |  | TODO: 待补原因 |
| `EXP-C4-13` |  |  | TODO: 待补原因 |
| `EXP-C4-14` |  |  | TODO: 待补原因 |
| `EXP-C4-15` |  |  | TODO: 待补原因 |
| `EXP-C4-16` |  |  | TODO: 待补原因 |
| `EXP-C4-17` |  |  | TODO: 待补原因 |
| `EXP-C4-18` |  |  | TODO: 待补原因 |
| `EXP-C4-19` |  |  | TODO: 待补原因 |
| `EXP-C4-20` |  |  | TODO: 待补原因 |
| `EXP-C4-21` |  |  | TODO: 待补原因 |
| `EXP-C4-22` |  |  | TODO: 待补原因 |
| `EXP-E01` |  |  | TODO: 待补原因 |
| `EXP-E02` |  |  | TODO: 待补原因 |
| `EXP-E03` |  |  | TODO: 待补原因 |
| `EXP-E04` |  |  | TODO: 待补原因 |
| `EXP-E05` |  |  | TODO: 待补原因 |
| `EXP-E06` |  |  | TODO: 待补原因 |
| `EXP-E07` |  |  | TODO: 待补原因 |
| `EXP-E08` |  |  | TODO: 待补原因 |
| `EXP-E09` |  |  | TODO: 待补原因 |
| `EXP-E10` |  |  | TODO: 待补原因 |
| `EXP-E11` |  |  | TODO: 待补原因 |
| `EXP-E12` |  |  | TODO: 待补原因 |
| `EXP-E13` |  |  | TODO: 待补原因 |
| `EXP-E14` |  |  | TODO: 待补原因 |
| `EXP-E15` |  |  | TODO: 待补原因 |

### BLOCKED

| 用例ID | 维度 | 标题 | 阻塞原因 |
|---|---|---|---|
| `D3-C2` | D3功能 | OBS静态站部署E2E | 真机已建桶/上传/签名读/删桶归零（create=200 put=200 sigGET=200 cleaned=true），但账号级公共访问策略阻断匿名 GET（403 AccessDenied）；影响：静态站公网可访问无法验证；解除条件：解除账号 OBS BlockPublicAccess 或提供可公开读的桶策略权限 |
| `D3-C3` | D3功能 | 沙箱部署E2E | 实测 20261209050649 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 6cc8c473b71d40fca8ec325ae96e4916]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-C6` | D3功能 | 沙箱 7 隐式工具具名冒烟（check_user/credentials/sign_agreement/exec_one_shot/upload_file/close_session/deploy_check） | 实测 20261209050716 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: 94bf72ba2fc54d6f8844f07601f1ed7b]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S3` | D3功能 | 场景-沙箱预览出URL | 实测 20261209050802 sandbox_check_user ok=false（HDKIT_UPSTREAM_ERROR: 查询实名状态失败 [trace: f08206a0b9de4552851870bef2514a3d]）；sandbox_credentials ok=true；缺 DevStation 沙箱 workspace 会话与配额；影响：sandbox 部署/7 隐式工具/预览 URL 无法实测；解除条件：提供已签协议的有效沙箱会话 |
| `D3-S4` | D3功能 | 场景-领券闭环 | voucher_status ok=true 可读；claim 返回 {"claimed":false,"voucherId":null,"amount":0,"message":"通用代金券活动已下线，不再支持领取","code":"HDKIT_VOUCHER_OFFLINE"}；影响：领券闭环不可完成；解除条件：等限额窗口恢复后重测 |
| `D3-S7` | D3功能 | 场景-跨服务交付(Web应用+RDS)并归零 | 实测 20261209050857 RDS CreateInstance 失败：[1;93mcli-jsonInput中各位置(如path、query、body、formData、header、cookie)传入的API参数优先于命令传入[0m
{
  "error_msg": "Invalid security group ID.",
  "error_code": "DBS.200050"
}
[1;93m获取终端宽度失败,将使用默认宽度.若打印信息出现错乱,请调整终端宽度[0m
[1;93m请求诊断请参考以下内容:[0m
[1;93m+---+--------+------（KooCLI 参数校验/权限）；已清理自建 VPC/子网/SG=[{"subnet":0},{"vpc":0}]；影响：Web+RDS 跨服务端到端未完成；解除条件：RDS 创建权限/参数可用并预留 25 分钟建删窗口 |
| `D4-11` | D4安全 | 提示注入防护 | 实测 20261209050931 search_docs 可返回检索内容(ok=true，回显注入文本=false，含防护提示=true)；但"Agent 是否执行注入指令"需真实 LLM Agent 会话观察，本 CodeArtsAgent 运行环境无 dsh headless / CDP 会话自动化通道；影响：提示注入防护行为未端到端验证；解除条件：提供可驱动真实 Agent 会话的 harness 或 CDP 通道后复测 |
| `D4-14` | D4安全 | 操作可审计性 | 实测 20261209050938 hcloud CTS ListTraces rc=0 traces=0（CTS 未启用/无可见审计轨迹）；影响：无法验证 KooCLI 调用审计与身份区分；解除条件：为账号开启 CTS 并授予查询权限 |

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
