# FINDINGS — 缺陷发现清单（OpenCode-DeepSeek-V4-Pro）

> **落盘路径**：`results/OpenCode/2026-12-07-1.92.93.23/Linux/FINDINGS.md`
> **生成时间**：`2026-12-07 05:25:00`（北京时间）
> **本清单是统一提单脚本的解析输入**：`scripts/file_issue.py` 硬编码解析标题与「根因」字段，格式严格。

## #1【P1】D4-6 --admin-pass 标志形态明文残留（脱敏缺口）

- **现象**：`redactSecrets` 能脱敏 `adminPass=<v>` 与 JSON `"adminPass":"<v>"`，但对 CLI 标志形态 `hcloud ecs CreateServer --admin-pass MyPwd123`（密钥值作为下一 argv 词元、以空白分隔）不折叠，明文 `MyPwd123` 残留。
- **断言**：`redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123")` 应不含 `MyPwd123`（应输出 `<redacted>`）。
- **根因**：`plugins/huaweicloud-core/src/safety/redact.ts:63`（`redactSecrets`）+ `plugins/huaweicloud-core/src/lib/supplemental-redaction.ts:16`（`SECRET_KEY_ALT`）—— 密钥值折叠仅覆盖 `key=value` / `key:value` / JSON 键形态；`--admin-pass <value>` 这种「横杠标志 + 空白分隔的下一词元」未进入折叠分支（`SECRET_KEY_SEP_RE` 为了防 `--task` 误判而限制分隔符为 `[=:]|\s|(?=["'])`，`--admin-pass` 中 `-pass` 后跟随空白的场景未命中），导致标志形态明文回显。
- **影响**：安全红线——`adminPass`（云主机管理员密码）为敏感凭证，回显/日志明文残留有泄露风险；与 D4-2/D4-3 同系列脱敏契约漂移。
- **证据**：`evidence/D4-6/stdout.txt`（第三行 `in=hcloud ... --admin-pass MyPwd123 -> "hcloud ecs CreateServer --admin-pass MyPwd123"`）
- **状态**：待提单

## #2【P1】EXP-E01 serviceCatalog 中文意图路由未命中（华北北京四云主机查询）

- **现象**：`huaweicloud_service_catalog(intent="帮我查一下我账号在华北北京四有哪些云主机")` 返回 `recommendedServices=["Run hcloud --help to list available services."]`，未命中 ECS。
- **断言**：该查询意图应路由到 `ECS`（至少含 ECS/相关计算服务）。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:405-407` —— 意图路由无命中时兜底返回占位串 `Run hcloud --help to list available services.`；「华北北京四（region）+ 云主机」组合句式中「云主机」未映射到 ECS 同义词表，导致空兜底（`empy fallback`），EXP-E01 判定 FAIL。
- **影响**：路由准确率下降（D10-3 设计级 92.9% 虽≥90%，但「带地域的中文主机查询」这一高频意图未命中，属路由覆盖缺口）。
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：待提单

## #3【P1】EXP-E08 诊断意图 explain_error 未路由（空兜底）

- **现象**：`huaweicloud_service_catalog(intent="我的ECS启动失败了 帮我分析原因")` 返回空服务命中（`services=["Run hcloud --help to list available services."]`、`fallback=true`），未能路由到诊断能力 `huaweicloud_explain_error`（工具已注册）。
- **断言**：诊断类意图（故障分析）应路由到 `explain_error` 诊断路径/至少命中相关服务，而非空兜底。
- **根因**：`plugins/huaweicloud-core/src/capability-catalog.ts:405-407` —— 意图分类表未覆盖「故障诊断/失败分析」句式，落入空兜底；`explain_error` 工具虽已在 `tools.js` 注册，但 serviceCatalog 路由层未建立「诊断意图 → explain_error」映射。
- **影响**：诊断场景路由失效，Agent 无法自动带出 `explain_error`，需回退到手工调用，用户体验与 D3-S8（排障指引）能力割裂。
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：待提单

## #4【P2】D8-9 遥测 sanitizeValue 未脱敏 AK/SK/token

- **现象**：`sanitizeValue("AK=ABC123DEF456GHI") => "AK=ABC123DEF456GHI"`、`sanitizeValue("sk=secret123") => "sk=secret123"`、`sanitizeValue("token=xyz123") => "token=xyz123"`，全部原样保留，未做任何密钥脱敏。
- **断言**：遥测取值层对含 AK/SK/token 的字符串应脱敏（`<redacted>`），不得把明文凭证写入 telemetry 事件。
- **根因**：`plugins/huaweicloud-core/src/telemetry/telemetry-values.ts:27`（`sanitizeValue`）—— 仅做换行折叠 + 长度截断，无 AK/SK/token 正则脱敏；与安全层 `redactSecrets`/`sanitizeValue` 契约不一致。
- **影响**：安装 ID、遥测值等遥测字段若承载凭证，会明文上报，违反「安装 ID 与遥测值脱敏」要求。
- **证据**：`evidence/D8-9/stdout.txt`
- **状态**：待提单

## #5【测试侧】D3-C1 ECS 生命周期归零确认 180s 窗口超时（异步删除最终一致）

- **现象**：ECS 最低配置 `c6.large.2` 建→ACTIVE→`DeleteServers` 返回 `exit=0`（job_id 已受理），但 `ListServersDetails --server_id=<id>` 在 18×10s=180s 内仍返回该实例，探针 `zero=false`，D3-C1 判定 FAIL；随后手动核验该 ECS 已消失、VPC/子网已删（归零）。
- **断言**：预期「建 → ACTIVE → 删 → 归零」。实际删除成功但「归零」确认超过 180s 窗口。
- **根因**：HCS ECS 删除为异步任务，`DeleteServers` 受理后实例从删除中到彻底移除耗时 >180s，探针的归零确认窗口不足 —— 属测试侧时序问题，非产品功能缺陷。
- **证据**：`evidence/D3-C1/stdout.txt`（`ECS 状态=ACTIVE ACTIVE=true` / `Delete exit=0` / `ECS 归零=false` / `删子网 exit=0` / `删VPC exit=0`）
- **状态**：测试侧，不予提单