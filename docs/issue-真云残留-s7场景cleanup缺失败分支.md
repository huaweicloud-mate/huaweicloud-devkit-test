# [测试基建] s7 场景真云用例 cleanup 缺失败分支回滚，codearts1 客户端连续漏清理云资源

## 问题概述

近两周，华为云测试账户（cn-north-4）反复出现真云测试残留资源。`tctest-*` 前缀（真云用例标准资源标签）的资源被创建后不回收，累计产生按需计费的 ECS / RDS / EIP 残留。经 CTS 审计 + 巡检溯源，定位到 **testbot4 的 codearts1 客户端**。

## 时间线（同前缀 s7 场景，已 3 次漏清理）

| 日期 | 残留 | 来源 |
|---|---|---|
| 2026-11-20 16:12/17:12 | `tctest-s7-*` 18 项（VPC×4 + 子网×3 + 安全组×6 + 空挂EIP + RDS×2 CREATE FAIL） | testbot4 (119.8.181.45) |
| 2026-11-21 | `tctest-s7-*` 残留 | 同上 |
| 2026-11-23 05:40~05:41 | `tctest-codearts1-s7*` 11 项（VPC×5 + 安全组×5 + RDS×1 CREATE FAIL） | testbot4 的 codearts1 |

## 根因

1. **cleanup 只覆盖「正常走完」路径，没覆盖「中间资源创建失败」的失败分支**：
   - 用例流程是「建 VPC → 子网 → EIP → 安全组 → RDS」，`finally` 反序删除假设整链走完。
   - 实测走到 RDS 这步 **创建失败（CREATE FAIL）→ 用例抛异常/中断 → 前面已建的 VPC/子网/EIP/安全组没有回滚**，RDS 还留了 CREATE FAIL 残尸。
2. **残留 VPC 全是「空壳」**（`virsubnet=0`、只有路由表）：说明「建 VPC 后、后续步骤失败」，不是正常完成后的漏删。
3. **codearts1 在 1 分钟内连环重复**：11-23 凌晨 05:40~05:41 连续建 5 个 VPC 不删，说明失败重试循环里每次都新建资源、从不回收。

## 证据

- **CTS 审计**（11-20 / 11-23）：`createVpc` / `createInstance` / `createEip` / `createSecurityGroup` 事件，`source_ip=119.8.181.45`（testbot4），`user=hw018619646`。
- **巡检**：连续多日抓到 `tctest-*` 残留（11-19 18 项、11-21 2 项、11-22 2 项、11-23 13 项），每次均手动清理归零。

## 建议修复

1. **cleanup 增加「失败分支全量反查删除」兜底**：无论用例走到哪一步，`finally`/异常路径都按**本轮命名前缀**（`tctest-*` / 时间戳）反查并删除所有已建资源（VPC/子网/EIP/安全组/RDS 全类型，含 CREATE FAIL 失败态 RDS）。
2. **RDS 失败态的删除路径补上**：当前 `CREATE FAIL` 的 RDS 残留未走 `DeleteInstance`（或 BatchDeleteInstance），需在 cleanup 里一并处理。
3. （可选）给资源打 owner tag 或按客户端分账号，便于残留追溯。

## 影响

- 按需计费资源（ACTIVE ECS / 空挂 EIP / EVS / 失败 RDS）持续扣费，需每日人工巡检清理，治标不治本。