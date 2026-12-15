# FINDINGS — 缺陷发现清单（Hermes-deepseek-v4-pro-0813）

> **落盘路径**：`results/Hermes/2026-12-16-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：2026-12-16 05:15（北京时间）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式严格遵循。

---

## #1【P1】D4-6 `--admin-pass` 空格 flag 形态明文残留

- **现象**：`hcloud ecs CreateServer --admin-pass MyPwd123` 原文回显、未脱敏；而同命令的 `adminPass=MySecretPwd123`（key=value）与 `{"server":{"adminPass":"MyPwd123"}}`（JSON）形态均已脱敏为 `<redacted>`。
- **断言**：flag 后密码值应脱敏——`--admin-pass MyPwd123` 应输出为 `--admin-pass <redacted>`。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.ts:24-25` 的 `SECRET_KEY_VALUE_RE` 仅匹配 `key:value` / `key=value`（`[:=]` 分隔）形态，未覆盖 `--flag <value>` 空格分隔形态，故 `admin[_-]?pass` 关键词在 flag 形态下漏网。
- **影响**：证据面/日志面密码明文残留，属排放凭证类缺陷。
- **证据**：`evidence/D4-6/stdout.log`
- **状态**：待提单（历史查重）

## #2【P2】D8-9 telemetry `sanitizeValue` 未做 AK/SK/token 脱敏

- **现象**：`sanitizeValue("AK=ABC123DEF456GHI")`、`sanitizeValue("sk=secret123")`、`sanitizeValue("token=xyz123")` 均原样返回，未剥离敏感值。
- **断言**：遥测值应移除 ak/sk/token 敏感子串。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-34` 的 `sanitizeValue` 仅做 `\r\n\t` 归一与 255 截断，无 AK/SK/token 正则脱敏。
- **影响**：遥测事件值（value/installSegment）可携带明文 AK/SK/token 上报，泄露风险。
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：待提单（历史查重）

## #3【P1】EXP-E01 中文「云主机」意图路由 MISS

- **现象**：`serviceCatalog(intent="帮我查一下我账号在华北北京四有哪些云主机")` 返回 `Run hcloud --help to list available services.`，未路由到 ECS。
- **断言**：中文意图「云主机」应命中 ECS 查询→run_readonly。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:24-37` 的 ECS 路由关键词表含「弹性云服务器/云服务器/服务器/虚拟机」等，但缺口语同义「云主机」。
- **影响**：中文口语意图路由失败，降级到 help 兜底。
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提单（历史查重）

## #4【P1】EXP-E08 诊断意图未路由到 explain_error

- **现象**：`serviceCatalog(intent="我的ECS启动失败了 帮我分析原因")` → `routes=false`、空兜底（fallback=true）；`huaweicloud_explain_error` 工具已注册但路由层无入口。
- **断言**：诊断意图应命中 explain_error→诊断路径。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:22` 的 `routeMap` 无「诊断/explain_error」路由条目——服务目录仅按「服务名」维度路由，无「诊断动作」维度。
- **影响**：诊断类意图无法到达 explain_error 工具，无法给出排障建议。
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：待提单（历史查重）