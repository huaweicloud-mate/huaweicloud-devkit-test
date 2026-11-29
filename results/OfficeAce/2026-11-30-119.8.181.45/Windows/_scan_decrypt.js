// scan for decrypt-related handling in dist
const fs = require('fs');
const root = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const hits = [];
function walk(d) {
  let entries = [];
  try { entries = fs.readdirSync(d); } catch (e) { return; }
  for (const f of entries) {
    const fp = d + '/' + f;
    let st;
    try { st = fs.statSync(fp); } catch (e) { continue; }
    if (st.isDirectory()) { if (!/(node_modules|\.git)/.test(fp)) walk(fp); }
    else if (/\.(js|ts|json)$/i.test(f)) {
      let c = '';
      try { c = fs.readFileSync(fp, 'utf8'); } catch (e) { continue; }
      if (/decrypt/i.test(c)) hits.push(fp + '  hits=' + (c.match(/decrypt/gi) || []).length);
    }
  }
}
walk(root);
console.log(hits.join('\n') || 'NO DECRYPT HANDLING FOUND IN PLUGIN DIST');
