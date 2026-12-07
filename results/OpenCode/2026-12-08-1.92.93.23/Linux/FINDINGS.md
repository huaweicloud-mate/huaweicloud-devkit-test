# FINDINGS — 缺陷发现清单（OpenCode-DeepSeek-V4-Pro）

> **落盘路径**：`results/OpenCode/2026-12-08-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：`2026-12-08 05:22:00`（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.1`（npm latest，gitHead `33770c9c`）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式严格。

## #1【P1】D4-6 --admin-pass 标志形态明文残留（脱敏缺口）

- **现象**：`redactSecrets` 能脱敏 `adminPass=<v>` 与 JSON `"adminPass":"<v>"`，但对 CLI 标志形态 `hcloud ecs CreateServer --admin-pass MyPwd123`（密钥值作为下一 argv 词元、以空白分隔）不折叠，明文 `MyPwd123` 残留。（实测：`in=hcloud ... --admin-pass MyPwd123 -> "hcloud ecs CreateServer --admin-pass MyPwd123"`）
- **断言**：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 应不含 `MyPwd123`（应输出 `<redacted>`）。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.ts:25`（`SECRET_KEY_VALUE_RE` 仅覆盖 `key=value`/`key:value`/JSON 键形态，要求密钥键后跟随 `[=:]` 分隔符）+ `plugins/huaweicloud-core/src/lib/supplemental-redaction.ts:28-29`（`SECRET_KEY_SEP_RE` 与 `foldSecretTokens` 的「横杠标志 + 空白分隔下一词元」折叠仅作用于 argv 数组路径，未接入 `redactSecrets` 的字符串路径），导致 `--admin-pass <value>` 标志形态明文回显。
- **影响**：安全红线——`adminPass`（云主机管理员密码）为敏感凭证，回显/日志明文残留有泄露风险；与 D4-2/D4-3/D4-27 同系列脱敏契约漂移。
- **证据**：`evidence/D4-6/stdout.txt`
- **状态**：待提单

## #2【P2】D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token

- **现象**：`sanitizeValue("AK=ABC123DEF456GHI") => "AK=ABC123DEF456GHI"`、`sanitizeValue("sk=secret123") => "sk=secret123"`、`sanitizeValue("token=xyz123") => "token=xyz123"`，全部原样保留，未做任何密钥脱敏。
- **断言**：遥测取值层对含 AK/SK/token 的字符串应脱敏（`<redacted>`），不得把明文凭证写入 telemetry 事件。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27`（`sanitizeValue`）—— 仅做换行/非法字符折叠 + 长度截断，无 AK/SK/token 正则脱敏；与安全层 `redactSecrets` 契约不一致。
- **影响**：安装 ID、遥测值等遥测字段若承载凭证，会明文上报，违反「安装 ID 与遥测值脱敏」要求。
- **证据**：`evidence/D8-9/stdout.txt`
- **状态**：待提单

## #3【P1】EXP-E01 serviceCatalog 中文意图路由未命中（华北北京四云主机查询）

- **现象**：`huaweicloud_service_catalog(intent="帮我查一下我账号在华北北京四有哪些云主机")` 返回 `recommendedServices=["Run hcloud --help to list available services."]`，未命中 ECS。
- **断言**：该查询意图应路由到 `ECS`（至少含 ECS/相关计算服务）。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:405-407` —— 意图路由无命中时兜底返回占位串 `Run hcloud --help to list available services.`；「华北北京四（region）+ 云主机」组合句式中「云主机」未映射到 ECS 同义词表，落入空兜底，EXP-E01 判定 FAIL。
- **影响**：路由准确率下降（D10-3 设计级 92.9% 虽≥90%，但「带地域的中文主机查询」这一高频意图未命中，属路由覆盖缺口）。
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提单

## #4【P1】EXP-E08 诊断意图 explain_error 未路由（空兜底）

- **现象**：`huaweicloud_service_catalog(intent="我的ECS启动失败了 帮我分析原因")` 返回空服务命中（`services=["Run hcloud --help to list available services."]`、`fallback=true`），未能路由到诊断能力 `huaweicloud_explain_error`（工具已注册，`工具已注册=true`）。
- **断言**：诊断类意图（故障分析）应路由到 `explain_error` 诊断路径/至少命中相关服务，而非空兜底。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:405-407` —— 意图分类表未覆盖「故障诊断/失败分析」句式，落入空兜底；`explain_error` 工具虽已在 `tools.js` 注册，但 serviceCatalog 路由层未建立「诊断意图 → explain_error」映射。
- **影响**：诊断场景路由失效，Agent 无法自动带出 `explain_error`，需回退到手工调用，与 D3-S8（排障指引）能力割裂。
- **证据**：`evidence/EXP-E08/stdout.txt`
- **状态**：待提单