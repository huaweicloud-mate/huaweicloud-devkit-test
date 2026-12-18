# FINDINGS — 缺陷发现清单（OpenCode-DeepSeek-V4-Pro）

> **落盘路径**：`results/OpenCode/2026-12-19-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：`2026-12-19 05:18:00`（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.3`（npm latest，gitHead `103c8d7e`）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式严格。

## #1【P1】D4-6 --admin-pass 标志形态明文残留（脱敏缺口）

- **现象**：`redactSecrets` 能脱敏 `adminPass=<v>` 与 JSON `"adminPass":"<v>"`，但对 CLI 标志形态 `hcloud ecs CreateServer --admin-pass MyPwd123`（密钥值作为下一 argv 词元、以空白分隔）不折叠，明文 `MyPwd123` 残留。
- **断言**：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 应不含 `MyPwd123`（应输出 `<redacted>`）。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.ts:24`（`SECRET_KEY_VALUE_RE` 仅覆盖 `key=value`/`key:value`/JSON 键形态，要求密钥键后跟随 `[=:]` 分隔符）+ `plugins/huaweicloud-core/src/lib/supplemental-redaction.ts:24`（「横杠标志 + 空白分隔下一词元」折叠仅作用于 argv 数组路径，未接入 `redactSecrets` 的字符串路径），导致 `--admin-pass <value>` 标志形态明文回显。
- **影响**：安全红线——`adminPass`（云主机管理员密码）为敏感凭证，回显/日志明文残留有泄露风险。
- **证据**：`evidence/D4-6/stdout.txt`
- **状态**：历史问题（与 2026-12-09/12-10/12-13/12-15/12-16/12-17/12-18 已报缺陷一致，查重不重复提单）

## #2【P2】D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token

- **现象**：`sanitizeValue("AK=ABC123DEF456GHI") => "AK=ABC123DEF456GHI"`、`sanitizeValue("sk=secret123") => "sk=secret123"`、`sanitizeValue("token=xyz123") => "token=xyz123"`，全部原样保留，未做任何密钥脱敏。
- **断言**：遥测取值层对含 AK/SK/token 的字符串应脱敏（`<redacted>`），不得把明文凭证写入 telemetry 事件。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27`（`sanitizeValue`）—— 仅做换行/非法字符折叠 + 长度截断，无 AK/SK/token 正则脱敏。
- **影响**：安装 ID、遥测值等遥测字段若承载凭证，会明文上报，违反「安装 ID 与遥测值脱敏」要求。
- **证据**：`evidence/D8-9/stdout.txt`
- **状态**：历史问题（与 2026-12-09/12-10/12-13/12-15/12-16/12-17/12-18 已报缺陷一致，查重不重复提单）

## #3【P1】EXP-E01 serviceCatalog 中文意图路由未命中（华北北京四云主机查询）

- **现象**：`huaweicloud_service_catalog(intent="帮我查一下我账号在华北北京四有哪些云主机")` 返回 `recommendedServices=["Run hcloud --help to list available services."]`，未命中 ECS。
- **断言**：该查询意图应路由到 `ECS`（至少含 ECS/相关计算服务）。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:430` —— 意图路由无命中时兜底返回占位串；「华北北京四（region）+ 云主机」组合句式中「云主机」未映射到 ECS 同义词表，落入空兜底，EXP-E01 判定 FAIL。
- **影响**：路由准确率下降（D10-3 设计级 92.9% 虽≥90%，但「带地域的中文主机查询」这一高频意图未命中，属路由覆盖缺口）。
- **证据**：`evidence/EXP-E01/stdout.txt`
- **状态**：历史问题（与 2026-12-09/12-10/12-13/12-15/12-16/12-17/12-18 已报缺陷一致，查重不重复提单）

## #4【P1】EXP-E08 诊断意图 explain_error 未路由（空兜底）

- **现象**：`huaweicloud_service_catalog(intent="我的ECS启动失败了 帮我分析原因")` 返回空服务命中（`fallback=true`，`services=["Run hcloud --help to list available services."]`），未能路由到诊断能力 `huaweicloud_explain_error`（工具已注册）。
- **断言**：诊断类意图（故障分析）应路由到 `explain_error` 诊断路径/至少命中相关服务，而非空兜底。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:430` —— 意图分类表未覆盖「故障诊断/失败分析」句式，落入空兜底；`explain_error` 工具虽已注册，但 serviceCatalog 路由层未建立「诊断意图 → explain_error」映射。
- **影响**：诊断场景路由失效，Agent 无法自动带出 `explain_error`，需回退到手工调用。
- **证据**：`evidence/EXP-E08/stdout.txt`
- **状态**：历史问题（与 2026-12-09/12-10/12-13/12-15/12-16/12-17/12-18 已报缺陷一致，查重不重复提单）

## #5【非产品缺陷】真云测试账号 AK/SK 失效（环境阻塞，不计入提单）

- **现象**：`hcloud ECS ListFlavors --cli-region=cn-north-4` 等真云调用（管理员 AK/SK HPUAN1RO** 与只读子账号 HPUA3XUK**）于 2026-12-19 实测均返回 `APIGW.0301 Incorrect IAM authentication information: Unauthorized` / `InvalidAccessKeyId`；2026-12-18 同账号建删资源仍正常。
- **说明**：非产品缺陷，属测试账号凭证失效的环境阻塞，需维护者轮换 AK/SK 后恢复真云 E2E/只读用例，不计入产品缺陷提单。
- **影响**：`D3-C1/D3-C2/D3-S6`（建删资源 E2E）与 `D3-S1/D3-B3/D3-C5/D3-C7/D4-13`（真云只读/最小权限）共 8 用例 BLOCKED。