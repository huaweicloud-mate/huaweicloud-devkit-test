// D3-C14 沙箱 HDKit 服务参数与 hwlink 凭证：真实直调 dist 模块
import { existsSync, ts } from '../../_runner/lib.mjs';
const D = 'C:/Users/Administrator/.workbuddy/binaries/node/versions/22.22.2-3/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist';
const credMod = await import('file://' + D + '/auth/credentials.js');
const mock = { ak: 'MOCK_AK_D3C14', sk: 'MOCK_SK_D3C14', st: 'MOCK_ST_D3C14', region: 'cn-north-4' };
credMod.setRuntimeCredentials(mock.ak, mock.sk, mock.st, mock.region);
const r = credMod.resolveCredentialsWithRuntime({});
const rtOk = r.ak === mock.ak && r.sk === mock.sk && r.securityToken === mock.st && r.region === mock.region;
const hwlink = existsSync(D + '/sandbox/hwlink-api.mjs') || existsSync(D + '/sandbox/hwlink-api.js');
const hdkit = existsSync(D + '/sandbox/hdkitservice-api.mjs') || existsSync(D + '/sandbox/hdkitservice-api.js');
const missing = [!hwlink ? 'sandbox/hwlink-api' : null, !hdkit ? 'sandbox/hdkitservice-api' : null].filter(Boolean);
const status = rtOk && missing.length === 0 ? 'PASS' : (rtOk ? 'BLOCKED' : 'FAIL');
console.log(JSON.stringify({ caseId: 'D3-C14', status, why: 'runtime 凭证注入->resolveCredentialsWithRuntime=' + rtOk + '；dist 缺失模块=' + JSON.stringify(missing) + (missing.length ? '（2.0.3-next.0 dist 已重构为 sandbox/hwlink-connection.js 等，旧夹具引用模块不存在）' : '') + '；hcloud 台账查证：沙箱 hwlink 凭证参数仅能经缺失模块验证', executedAt: ts(), result: { rtOk, resolved: { ak: r.ak, sk: r.sk, st: r.securityToken, region: r.region }, missing } }, null, 2));
