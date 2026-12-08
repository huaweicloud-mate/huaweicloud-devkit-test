# FINDINGS — 缺陷清单（OpenCode-DeepSeek-V4.1-Flash-1017）

> **归档目录**：`results/OpenCode/2026-12-09-119.8.181.45/Windows/FINDINGS.md`
> **测试日期**：2026-12-09（北京时间）
> **被测版本**：`huaweicloud-devkit@2.0.1`（npm latest 正式版，gitHead 33770c9c）
> **执行路径**：daily 全量 146（设计级 107 + 展开级 39）；PASS 125 / FAIL 13 / BLOCKED 5 / SPEC-MISMATCH 3 / NOT_RUN 0

---

## #1【P0】D1-39 Windows 升级检测链可用性（FAIL）

- **现象**：judgeUpdate 返回 result=check_failed，distTags=null，Windows 下 npm dist-tags 查询失败
- **断言**：judgeUpdate 应返回 distTags 非空且 result=ok
- **根因**：`plugins/huaweicloud-core/src/update-registry.ts:403` queryDistTagsSync 调 spawnSync('npm ... dist-tags --json') 返回 null，`:40` parseDistTagsOutput 解析 null
- **影响**：Windows 升级检测链静默降级，无法判定最新版本
- **证据**：`evidence/D1-39/stdout.log`
- **状态**：FAIL

## #2【P2】D1-68 图标离线与区域环境变量（FAIL）

- **现象**：iconSource=snapshot, region=cn-north-4, regionOk=false；HW_REGION 抢先于 HUAWEICLOUD_REGION
- **断言**：iconSource/region 应优先取 HUAWEICLOUD_REGION 且 regionOk=true
- **根因**：`plugins/huaweicloud-core/src/icon.ts` region 优先级判定顺序错误（HW_REGION 抢先）
- **影响**：图标离线与区域判定不符，影响 region 路由
- **证据**：`evidence/D1-68/stdout.log`
- **状态**：FAIL

## #3【P1】D2-10 R7 current 档跟随（FAIL）

- **现象**：show_profile_redacted 以 --cli-profile default 两参数执行，KooCLI 返回 [USE_ERROR] 参数格式错误
- **断言**：命令应生成 --cli-profile=default，ok=true
- **根因**：`plugins/huaweicloud-core/src/packs/huaweicloud-cli/tools.ts:73` args.push('--cli-profile', String(profile)) 以两参数形式
- **影响**：current 档 profile 跟随失败，脱敏路径不可用
- **证据**：`evidence/D2-10/stdout.log`
- **状态**：FAIL

## #4【P0】D4-19 确认流下预检仍生效（FAIL）

- **现象**：planHcloudCommand classification.decision=deny 但 findings=[]，风险预检未在确认流程生效
- **断言**：确认流程应包含风险预检 findings 且正确阻断
- **根因**：`plugins/huaweicloud-core/src/hcloud-plan.ts:311` planHcloudCommand 未接入 src/risk-rule-engine.ts evaluateCommandRisk
- **影响**：风险预检未生效，高危操作可能在确认流放行
- **证据**：`evidence/D4-19/stdout.log`
- **状态**：FAIL

## #5【P0】D2-4 凭证脱敏正确性（FAIL）

- **现象**：show_profile_redacted ok=false errorCode=PARAM_ERROR，无法验证脱敏；leak=false
- **断言**：脱敏命令应成功执行并输出 <redacted>，无明文凭证泄漏
- **根因**：同 D2-10：show_profile_redacted 携带 --cli-profile 空格分隔参数
- **影响**：凭证脱敏路径无法验证（无泄漏证据，leak=false）
- **证据**：`evidence/D2-4/stdout.log`
- **状态**：FAIL

## #6【P1】D3-B3 run_readonly 脱敏执行（FAIL）

- **现象**：run_readonly_command tool ok=false APIGW.0301 Unauthorized，而直连 hcloud ECS ListServersDetails code=0
- **断言**：只读执行路径应与直连一致返回 code=0
- **根因**：`plugins/huaweicloud-core/src/tools.ts` run_readonly_command 阻断层与直连 hcloud 不一致
- **影响**：只读执行被误拦截，功能不可用
- **证据**：`evidence/D3-B3/stdout.log`
- **状态**：FAIL

## #7【P1】D4-8 Python/Node 策略一致（FAIL）

- **现象**：双路径判定不一致 src=deny, tool=warn
- **断言**：两路径判定应一致（同为 deny 或同为 warn）
- **根因**：`plugins/huaweicloud-core/src/risk-rule-engine.ts` 前端拦截层与 wrapper 标注未对齐
- **影响**：策略一致性缺失，存在绕过判定风险
- **证据**：`evidence/D4-8/stdout.log`
- **状态**：FAIL

## #8【P2】D8-9 安装 ID 与遥测值脱敏（FAIL）

- **现象**：sanitizeValue 仅去控制字符，未移除 AK/SK/token，installId stable=true
- **断言**：遥测值应将 AK/SK/token 脱敏为 <redacted>
- **根因**：`plugins/huaweicloud-core/src/telemetry.ts` sanitizeValue 未做敏感值移除
- **影响**：遥测可能泄漏敏感凭证字段
- **证据**：`evidence/D8-9/stdout.log`
- **状态**：FAIL

## #9【P1】D9-1 tools/list 合规（FAIL）

- **现象**：tools/list count=57 vs registry=63，schema 校验不通过
- **断言**：tools/list 数量与 registry 一致且 schema 合法
- **根因**：`plugins/huaweicloud-core/src/tools.ts` tools/list 实际与已注册不符
- **影响**：协议工具清单不完整，客户端发现能力缺失
- **证据**：`evidence/D9-1/stdout.log`
- **状态**：FAIL

## #10【P1】D10-3 路由准确率+混淆矩阵（FAIL）

- **现象**：serviceCatalog 路由准确率 86.7% < 90%，13/15 命中，MISS: EXP-E01, EXP-E08
- **断言**：serviceCatalog 路由准确率应 ≥ 90%
- **根因**：`plugins/huaweicloud-core/src/service-catalog.ts` 兜底路由未命中 ECS / explain_error
- **影响**：评测集路由门禁不达标
- **证据**：`evidence/D10-3/stdout.log`
- **状态**：FAIL

## #11【P1】EXP-D5-1-3 tools/list 数量与 schema（FAIL）

- **现象**：tools/list count=57 registry=63 数量/schema 不符
- **断言**：tools/list 数量与 registry 一致且 schema 合法
- **根因**：同 D9-1：tools/list 实际与已注册不符
- **影响**：展开级协议用例不达标
- **证据**：`evidence/EXP-D5-1-3/stdout.log`
- **状态**：FAIL

## #12【P1】EXP-E01 serviceCatalog 命中 ECS 混淆（FAIL）

- **现象**：未命中 ECS，serviceCatalog 返回兜底（fallback=true, baseline MISS）
- **断言**：应路由命中 ECS
- **根因**：`plugins/huaweicloud-core/src/service-catalog.ts` serviceCatalog 兜底路由缺失
- **影响**：评测集 ECS 意图路由 MISS
- **证据**：`evidence/EXP-E01/stdout.log`
- **状态**：FAIL

## #13【P1】EXP-E08 serviceCatalog 命中 explain_error（FAIL）

- **现象**：未命中 explain_error，serviceCatalog 返回兜底（fallback=true, baseline MISS）
- **断言**：应路由命中 explain_error
- **根因**：`plugins/huaweicloud-core/src/service-catalog.ts` explain_error 路由缺失
- **影响**：评测集 explain_error 意图路由 MISS
- **证据**：`evidence/EXP-E08/stdout.log`
- **状态**：FAIL

## #14【P0】D10-4 规则库契约漂移（SPEC-MISMATCH）

- **现象**：规则库实为 15 deny + 14 warn（契约 9+7，warn 多 7 条）
- **断言**：规则库应与契约 9 deny + 7 warn 一致
- **根因**：`plugins/huaweicloud-core/safety/rules/cloud-risk-rules.json` 较契约新增 7 条 warn
- **影响**：安全规则门禁判定偏移
- **证据**：`evidence/D10-4/stdout.log`
- **状态**：SPEC-MISMATCH

## #15【P1】D2-16 auth_switch import 审批门控（SPEC-MISMATCH）

- **现象**：auth_switch import 引入 USER_CONFIRMATION_REQUIRED，未批准前不擦除；契约由立即擦除漂移为审批后擦除
- **断言**：应按契约立即擦除（或更新契约明确审批后擦除）
- **根因**：`plugins/huaweicloud-core/src/auth-switch.ts` import 路径新增审批门控
- **影响**：凭证导入行为与契约不一致
- **证据**：`evidence/D2-16/stdout.log`
- **状态**：SPEC-MISMATCH

## #16【P1】D9-9 caps 取消能力未声明（SPEC-MISMATCH）

- **现象**：initialize capabilities 未声明取消能力（capabilities={"tools":{"listChanged":true}}），-32000 断言无实现依据
- **断言**：initialize capabilities 应声明取消能力
- **根因**：`plugins/huaweicloud-core/src/mcp-server.ts` initialize capabilities 未声明取消能力
- **影响**：取消能力契约无实现，断言落空
- **证据**：`evidence/D9-9/stdout.log`
- **状态**：SPEC-MISMATCH

## BLOCKED（5 条，环境/凭证阻塞，非产品缺陷）

- `D3-C3`：DevStation 沙箱上游不可用：HDKIT_UPSTREAM_ERROR 查询实名状态失败 [trace: 73bffc152c944245b17fef8e5e05269e]；解除条件：HDKIT 服务恢复实名状态查询
- `D3-C6`：7 个沙箱工具已注册，check_user 上游失败：HDKIT_UPSTREAM_ERROR 查询实名状态失败 [trace: 2fd4bdd8377345aa8955843156d6485e]；解除条件：HDKIT 服务恢复
- `D3-C14`：沙箱上游不可用：ASK_CONFIRMATION_REQUIRED；解除条件：HDKIT 服务恢复
- `D3-S4`：代金券接口依赖有效 AK/SK，本机凭证被拒：HDKIT_VOUCHER_OFFLINE 通用代金券活动已下线，不再支持领取
- `D3-S7`：多服务编排前置阻塞：沙箱上游不可用 + test001 无 RDS 写权限（Pdp.0001），无法完成建库+部署+清理闭环

> 本文件为当天测试的统一缺陷清单（不拆分），供 `file_issue.py` 统一提单使用。
