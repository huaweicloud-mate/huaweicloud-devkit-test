# FINDINGS — 缺陷发现清单（Hermes-deepseek-v4-pro-0813）

> **落盘路径**：`results/Hermes/2026-12-08-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：`2026-12-08 05:26:00`（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.1`（npm latest，gitHead `33770c9c`，PR #1226）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式必须严格遵循。

---

## #1【P1】D4-6 --admin-pass 标志形态命令未脱敏（admin 明文密码残留）

- **现象**：`redactString("hcloud ecs CreateServer --admin-pass MyPwd123")` 输出原样保留 `MyPwd123`；仅 `adminPass=value` 与 `"adminPass":"..."` 两种键值/JSON 形态被脱敏。复现输入：`hcloud ecs CreateServer --admin-pass MyPwd123`。
- **断言**：`redactString` 输出不得含 `MyPwd123` 明文（标志形态 `--admin-pass <值>` 必须脱敏为 `<redacted>`）。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.ts:25` —— `SECRET_KEY_VALUE_RE` 正则要求密钥（含 `admin[_-]?pass`）后紧跟 `=`/`:`（`\\s*[:=]`），而 `--admin-pass MyPwd123` 是空格式分隔、无 `=`/`:`，故标志形态无法命中；`isSecretKeyName`（redact.ts:9）虽能归一化匹配 `adminpass`，但仅用于对象键分支，字符串级 `redactString` 走不到。
- **影响**：ECS 开通时管理员密码以明文残留在命令脱敏输出/证据/会话上下文，安全红线（凭证明文）。
- **证据**：`evidence/D4-6/stdout.log` + `evidence/D4-6/stdout.txt`
- **状态**：历史复现（待复核）

## #2【P2】D8-9 telemetry sanitizeValue 未剥离 AK/SK/token（遥测明文泄露）

- **现象**：`sanitizeValue("AK=ABC123DEF456GHI")` 原样返回 `AK=ABC123DEF456GHI`，`sk=secret123`、`token=xyz123` 均不脱敏；`installId` 稳定不变（此点合规），但 AK/SK/token 完全明文。
- **断言**：`sanitizeValue` 对含 `AK/SK/token/access_key/secret` 的值应返回 `<redacted>` 或等价脱敏结果，不得含明文凭证。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27-34` —— `sanitizeValue()` 仅做换行/制表裁剪（`.replace(/[\r\n\t]+/g,' ')`）与长度截断（MAX_VALUE_LENGTH 255），无任何 AK/SK/token 脱敏正则，也未复用 `safety/redact.ts` 的 `redactString`。
- **影响**：hook 事件/遥测事件值经 `buildEvent`（telemetry-values.ts:45）直写时，含凭证的 value 明文进入遥测队列，潜在外发至遥测端点，凭证明文泄露。
- **证据**：`evidence/D8-9/stdout.log` + `evidence/D8-9/stdout.txt`
- **状态**：历史复现（待复核）

## #3【P1】EXP-E01 serviceCatalog 未识别「云主机」查询意图（路由落空）

- **现象**：`huaweicloud_service_catalog (intent="帮我查一下我账号在华北北京四有哪些云主机")` 返回 `recommendedServices=["Run hcloud --help to list available services."]`，未命中 ECS。
- **断言**：该意图应推荐 `ECS`（ECS 查询），至少返回非空服务列表。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:32-34` —— ECS 路由关键词列表含「弹性云服务器」「云服务器」「服务器」等，**缺「云主机」**；中文意图整串被 tokenize 为单一 token，英文 token 需精确匹配，嵌入中文串的「云主机」既无对应关键词、也无法命中英文 token。
- **影响**：最常见的「查云主机」说法路由到空兜底，用户需手动改述「云服务器」，意图引导失败率高。
- **证据**：`evidence/EXP-E01/stdout.log` + `evidence/EXP-E01/stdout.txt`
- **状态**：历史复现（待复核）

## #4【P1】EXP-E08 serviceCatalog 无诊断意图路由（explain_error 未接入路由）

- **现象**：`huaweicloud_service_catalog (intent="我的ECS启动失败了 帮我分析原因")` 返回空兜底 `["Run hcloud --help to list available services."]`；而 `huaweicloud_explain_error` 工具已注册存在，说明诊断能力在、路由未接入。
- **断言**：诊断/失败分析意图（「…启动失败/分析原因/排查」）应路由到 explain_error/诊断路径，而非空兜底。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:22-262` —— `routeMap` 仅含服务类路由，**无诊断/失败分析（explain_error）路由**；`explain_error` 是独立 tool（分发处），但 serviceCatalog 意图路由层从未把「诊断」语义（失败/分析原因/排查）导向该工具或相关诊断技能。
- **影响**：故障排查类意图（高频运维提问）路由落空，Agent 拿不到诊断引导。
- **证据**：`evidence/EXP-E08/stdout.log` + `evidence/EXP-E08/stdout.txt`
- **状态**：历史复现（待复核）