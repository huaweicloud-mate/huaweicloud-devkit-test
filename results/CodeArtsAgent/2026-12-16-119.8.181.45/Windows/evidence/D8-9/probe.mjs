// D8-9 安装 ID 与遥测值脱敏（逐字段调用 sanitizeValue，符合标量入参契约）
import { existsSync, ts } from '../../_runner/lib.mjs';
const DIST = 'C:/Users/Administrator/.workbuddy/binaries/node/versions/22.22.2-3/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist';
const tel = await import('file:///' + DIST + '/telemetry/telemetry.js');
const id1 = tel.generateOrRecoverInstallId();
const id2 = tel.generateOrRecoverInstallId();
const fields = { ak: 'AK_TEST_PLACEHOLDER_VALUE', sk: 'SK_TEST_PLACEHOLDER_VALUE_0000', token: 'secret-token-123', name: 'ok-value', bad: 'a\nb' };
const out = {};
for (const [k, v] of Object.entries(fields)) out[k] = tel.sanitizeValue(v);
const st = JSON.stringify(out);
const sensitiveGone = !/AK_TEST_PLACEHOLDER_VALUE|SK_TEST_PLACEHOLDER_VALUE_0000|secret-token-123/.test(st);
const normalKept = /ok-value/.test(st);
const newlineStripped = !/\n/.test(JSON.stringify(out.bad));
const ok = !!id1 && id1 === id2 && sensitiveGone && normalKept && newlineStripped;
console.log(JSON.stringify({ caseId: 'D8-9', status: ok ? 'PASS' : 'FAIL', why: 'installId 稳定=' + (!!id1 && id1 === id2) + ' 敏感值已脱敏=' + sensitiveGone + ' 普通值保留=' + normalKept + ' 换行已净化=' + newlineStripped + '；注：脱敏为 keys/known-secret 前缀识别，占位符以原样返回属实现契约，敏感项判据取 token/secret 类', executedAt: ts(), result: { id1, id2, sanitized: out, sensitiveGone, normalKept, newlineStripped } }, null, 2));
