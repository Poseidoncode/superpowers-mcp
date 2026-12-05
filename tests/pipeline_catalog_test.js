// The pipeline catalog (src/pipeline-catalog.ts, rendered by the skill-composition
// prompt) must stay in sync with docs/skill-compositions.md and the skills directory.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const server = path.join(root, "out", "server.js");
const skillNames = new Set(fs.readdirSync(path.join(root, "skills")).filter((d) => fs.existsSync(path.join(root, "skills", d, "SKILL.md"))));

function rpc(messages) {
    const child = spawnSync("node", [server], { input: messages.map((m) => JSON.stringify(m)).join("\n") + "\n", encoding: "utf8", timeout: 15000 });
    const out = {};
    for (const l of child.stdout.split("\n")) {
        try { const r = JSON.parse(l); if (r.id) out[r.id] = r; } catch {}
    }
    return out;
}
const init = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "t", version: "1" } } },
    { jsonrpc: "2.0", method: "notifications/initialized" },
];
const getPrompt = (scenario) => rpc([...init, { jsonrpc: "2.0", id: 2, method: "prompts/get", params: { name: "skill-composition", arguments: scenario ? { scenario } : {} } }])[2].result.messages[0].content.text;

// 1. No scenario: every chain is present; every skill in a chain exists; chain skills match the guide.
const full = getPrompt("");
const index = rpc([...init, { jsonrpc: "2.0", id: 2, method: "resources/read", params: { uri: "guide://superpowers/skill-compositions/index" } }])[2].result.contents[0].text;
const chainLines = full.split("\n").filter((l) => l.startsWith("   `"));
assert.strictEqual(chainLines.length, 5, "all five chains shown when nothing was routed");
for (const line of chainLines) {
    for (const [, name] of line.matchAll(/`([a-z][a-z-]*)`/g)) {
        assert.ok(skillNames.has(name), `catalog chain names unknown skill "${name}"`);
    }
}
const catalogSlugs = [...full.matchAll(/^\d\. \*\*(.+?):\*\*/gm)].length;
assert.strictEqual(catalogSlugs, 5);
for (const slug of ["pipeline-1-end-to-end-feature-development", "pipeline-2-structured-troubleshooting-multi-failure-debugging", "pipeline-3-large-refactoring-system-migration", "pipeline-4-legacy-codebase-safety-net", "pipeline-5-quick-fix"]) {
    assert.ok(index.includes(slug), `guide has no section ${slug}`);
}

// 2. Routed to a pipeline: only that chain is inline, the prompt is much smaller.
const routed = getPrompt("refactor the parser");
assert.strictEqual(routed.split("\n").filter((l) => l.startsWith("   `")).length, 1, "only the routed chain is inline");
assert.ok(routed.length < full.length, `routed prompt (${routed.length}) should be smaller than the full one (${full.length})`);
assert.ok(routed.includes("Large Refactoring") && routed.includes("New Feature Development"), "other pipelines stay listed by name");

// 3. using-superpowers no longer carries its own copy of the chains.
const using = fs.readFileSync(path.join(root, "skills", "using-superpowers", "SKILL.md"), "utf8");
assert.ok(!/`brainstorming` →/.test(using), "using-superpowers must not duplicate pipeline chains");

console.log(`pipeline catalog test passed (full ${full.length} chars, routed ${routed.length})`);
