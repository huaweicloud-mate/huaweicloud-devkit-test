# FINDINGS — 缺陷发现清单（Hermes-deepseek-v4-pro-0813）

> **落盘路径**：`results/Hermes/2026-12-14-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：2026-12-14 05:15（北京时间，每日定时全量测试）
> **被测对象**：huaweicloud-devkit v2.0.3-next.0（npm `@next`，gitHead `fe781da2`，PR #1246）
> **测试客户端**：Hermes (deepseek-v4-pro-0813) / Linux (aarch64) / 1.92.93.23 / Node v22.20.0
> **测试类型**：每日测试（daily 精选：设计级 107 + 展开级 43）
> **汇总**：产品缺陷 4 项（FAIL 4 = 设计级 2 + 展开级 2）。较上一日（2026-12-13，v2.0.2-next.2）：**版本升到 v2.0.3-next.0，结果完全一致，4 项全部历史复现**（v2.0.3-next.0 未包含对这些缺陷的修复）。本轮 143 PASS / 4 FAIL / 2 BLOCKED / 1 NOT_RUN。

---

## #1【P1】D4-6 redactSecrets 对 `--admin-pass` 空格 flag 形态未脱敏（明文残留）

- **现象**：v2.0.3-next.0 复测——`redactSecrets('hcloud ecs CreateServer --admin-pass MyPwd123')` 原样返回（明文残留）；对照 `adminPass=MySecretPwd123`（key=value）与 `{"adminPass":"MyPwd123"}`（JSON 带引号 key）均已正确脱敏为 `<redacted>`。即 JSON/`key=value`/对象路径三种形态已修复，仅剩 shell 空格 flag 形态漏网。
- **断言**：`redactSecrets('... --admin-pass <value>')` 应把 flag 后的密码值脱敏为 `<redacted>`，不得明文回显。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.js:19-39` `redactString()` 的所有脱敏分支（`SECRET_KEY_VALUE_RE:18/32`、authorization/blob `[:=]:31`、XML 标签 `:38`、AK/SK `:39`）均要求 `:`/`=` 分隔符；`isSecretKeyName:7` 虽含 `adminpass` 但仅用于对象 key 脱敏（`:53`），字符串内 `--admin-pass` 空格 flag 形态无正则命中，故密码明文原样穿透。
- **影响**：Agent 键入含明文 adminPass 的建机命令，日志/回显脱敏失效，密码可经对话/evidence 明文泄漏。
- **证据**：`evidence/D4-6/stdout.txt`

## #2【P2】D8-9 sanitizeValue 未做凭证脱敏（SPEC）

- **现象**：v2.0.3-next.0 复测——`sanitizeValue("AK=ABC123DEF456GHI")` / `sanitizeValue("sk=secret123")` / `sanitizeValue("token=xyz123")` 均原样返回，未移除敏感值；`installId` 稳定持久=true。
- **断言**：sanitizeValue 应移除 ak/sk/token 等敏感值后再写入遥测。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:21-28` `sanitizeValue()` 仅 `replace(/[\r\n\t]+/g,' ').trim()` + 超长 slice 截断，无 AK/SK/token 正则脱敏。
- **影响**：遥测字段若携带凭证将明文上报，审计/遥测面泄露风险。
- **证据**：`evidence/D8-9/stdout.txt`

## #3【P1】EXP-E01 serviceCatalog 中文「云主机」意图路由 MISS（回退 help）

- **现象**：v2.0.3-next.0 复测——`serviceCatalog({intent:'帮我查一下我账号在华北北京四有哪些云主机'})` → `recommendedServices=['Run hcloud --help to list available services.']`，未命中 ECS。
- **断言**：中文「云主机」意图应路由命中 ECS。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:21-34` ECS routeMap 关键词清单为 `['ecs','server','vm','instance','compute','flavor','image','弹性云服务器','云服务器','服务器','虚拟机','镜像']`，缺「云主机」同义词，导致该中文意图零关键词命中 → 走兜底 help。
- **影响**：ECS 场景中文意图召回漏常见同义词，路由准确率受影响。
- **证据**：`evidence/EXP-E01/stdout.txt`

## #4【P1】EXP-E08 serviceCatalog 诊断意图未路由到 explain_error（空兜底）

- **现象**：v2.0.3-next.0 复测——`serviceCatalog({intent:'我的ECS启动失败了 帮我分析原因'})` → `services=['Run hcloud --help to list available services.'] skills=['Use huaweicloud-core to route intent.']`，`routed=false`、空兜底=true；而 `huaweicloud_explain_error` 工具本身已注册（`tools.js:239-240` → `explain-error.js`），说明是路由层未接线而非工具缺失。
- **断言**：诊断/失败分析类中文意图应路由到 `huaweicloud_explain_error`（诊断路径），而非空兜底 help。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts` routeMap（约 19-283 行）无任何「诊断/失败分析/explain」路由条目，serviceCatalog 意图路由层未把诊断意图映射到 `explain_error`；`explain-error.ts` 处理器只通过 `tools.js:239` case 可达，路由层无入口。
- **影响**：故障诊断类自然语言意图无法经 serviceCatalog 落到排障工具，诊断能力对 Agent 不可达。
- **证据**：`evidence/EXP-E08/stdout.txt`