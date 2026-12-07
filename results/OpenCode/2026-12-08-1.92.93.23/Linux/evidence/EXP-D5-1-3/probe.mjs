// EXP-D5-1-1 / EXP-D5-1-3 — OpenCode 客户端插件清单发现 + tools/list 全量枚举
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync } = await import("node:fs");
const { join } = await import("node:path");
const { homedir } = await import("node:os");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");

// EXP-D5-1-1 OpenCode 插件清单发现（mcp.huaweicloud-devkit 入口 / opencode 配置）
{
  const out = []; let ok = false;
  try {
    const cfgPaths = [
      join(homedir(), ".config", "opencode", "opencode.json"),
      join(homedir(), ".config", "opencode", "opencode.jsonc"),
    ];
    let mcpEntry = false, cfgPath = "";
    for (const p of cfgPaths) {
      if (!existsSync(p)) continue;
      try {
        const txt = readFileSync(p, "utf8");
        if (/huaweicloud-devkit/.test(txt)) { mcpEntry = true; cfgPath = p; break; }
      } catch { /* jsonc 容忍 */ }
    }
    out.push(`opencode 配置 mcp.huaweicloud-devkit 入口=${mcpEntry} ${cfgPath}`);
    let skillsCount = 0;
    try { const r = await tools.callTool('huaweicloud_list_skills', {}); skillsCount = r?.count ?? r?.skills?.length ?? 0; } catch (e) { out.push("list_skills THROW " + e.message); }
    out.push(`list_skills count=${skillsCount}`);
    ok = mcpEntry && skillsCount > 0;
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "EXP-D5-1-1", ok ? "PASS" : "FAIL",
    ok ? "OpenCode 客户端插件清单可发现加载(mcp 入口 + 技能清单)" : "OpenCode 插件清单不可发现",
    out.join("\n"));
}

// EXP-D5-1-3 OpenCode tools/list 全量枚举 + schema 完整
{
  const td = tools.TOOL_DEFINITIONS;
  const missing = td.map(d => d.name).filter(n => !schemas.getToolSchema(n));
  land(EVD, import.meta, "EXP-D5-1-3", missing.length === 0 ? "PASS" : "FAIL",
    missing.length === 0 ? `OpenCode tools/list ${td.length} 工具全量可达 schema 完整` : `缺 schema: ${missing.join(',')}`,
    `tools=${td.length} 缺schema=${missing.length}`);
}

console.log("=== EXP-D5-1 DONE ===");