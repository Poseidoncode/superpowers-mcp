// Token-budget regression test: measures what the MCP server actually sends to
// the model (read_skill output, after server-side processing) and fails when a
// skill or a whole pipeline grows past its budget. Sizes are chars; tokens are
// estimated as chars / 4.
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const serverPath = path.join(__dirname, "..", "out", "server.js");
const skillsDir = path.join(__dirname, "..", "skills");

// Full feature pipeline, in order (see src/pipelines.ts FEATURE_PIPELINE).
const FEATURE_PIPELINE = [
    "using-superpowers",
    "brainstorming",
    "writing-plans",
    "using-git-worktrees",
    "subagent-driven-development",
    "test-driven-development",
    "verification-before-completion",
    "requesting-code-review",
    "finishing-a-development-branch",
];
// Budgets are ceilings, not targets: lower them as skills get leaner.
const MAX_SKILL_CHARS = 20000;
const MAX_PIPELINE_CHARS = 92000;
const MAX_PIPELINE_OUTLINE_CHARS = 20000;

function callRead(skillNames, section) {
    return new Promise((resolve, reject) => {
        const server = spawn("node", [serverPath], { env: { ...process.env } });
        const out = {};
        let buffer = "";
        const timeout = setTimeout(() => { server.kill(); reject(new Error("timed out")); }, 30000);
        server.stdout.on("data", (d) => {
            buffer += d.toString();
            const lines = buffer.split("\n");
            buffer = lines.pop();
            for (const line of lines) {
                if (!line.trim()) continue;
                let r;
                try { r = JSON.parse(line); } catch { continue; }
                if (r.id >= 10) {
                    if (r.error) { clearTimeout(timeout); server.kill(); return reject(new Error(JSON.stringify(r.error))); }
                    out[skillNames[r.id - 10]] = r.result.content[0].text;
                    if (Object.keys(out).length === skillNames.length) { clearTimeout(timeout); server.kill(); resolve(out); }
                }
            }
        });
        server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "token-budget", version: "1" } } }) + "\n");
        server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
        skillNames.forEach((name, i) => {
            const args = { skill_name: name };
            if (section) args.section = section;
            server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 10 + i, method: "tools/call", params: { name: "read_skill", arguments: args } }) + "\n");
        });
    });
}

(async () => {
    const all = fs.readdirSync(skillsDir).filter((d) => fs.existsSync(path.join(skillsDir, d, "SKILL.md"))).sort();
    const texts = await callRead(all);
    let pipelineTotal = 0;
    console.log("skill".padEnd(34), "chars".padStart(7), "~tokens".padStart(8));
    for (const name of all) {
        const n = texts[name].length;
        console.log(name.padEnd(34), String(n).padStart(7), String(Math.round(n / 4)).padStart(8));
        assert.ok(n <= MAX_SKILL_CHARS + 200, `${name}: ${n} chars exceeds per-skill budget ${MAX_SKILL_CHARS}`);
    }
    for (const name of FEATURE_PIPELINE) {
        assert.ok(texts[name] !== undefined, `pipeline skill missing: ${name}`);
        pipelineTotal += texts[name].length;
    }
    console.log(`feature pipeline: ${pipelineTotal} chars (~${Math.round(pipelineTotal / 4)} tokens), budget ${MAX_PIPELINE_CHARS}`);
    assert.ok(pipelineTotal <= MAX_PIPELINE_CHARS, `feature pipeline ${pipelineTotal} chars exceeds budget ${MAX_PIPELINE_CHARS}`);

    const outlines = await callRead(FEATURE_PIPELINE, "outline");
    const outlineTotal = FEATURE_PIPELINE.reduce((sum, name) => sum + outlines[name].length, 0);
    console.log(`feature pipeline outlines: ${outlineTotal} chars (~${Math.round(outlineTotal / 4)} tokens), budget ${MAX_PIPELINE_OUTLINE_CHARS}`);
    assert.ok(
        outlineTotal <= MAX_PIPELINE_OUTLINE_CHARS,
        `feature pipeline outlines ${outlineTotal} chars exceeds budget ${MAX_PIPELINE_OUTLINE_CHARS}`
    );

    // Flowchart graphs must not reach the model; the anti-pattern example must stay.
    for (const name of all) {
        assert.ok(!/^```dot[ \t]*\r?\n[ \t]*(strict\s+)?(di)?graph\b/m.test(texts[name]), `${name}: digraph fence leaked to client`);
    }
    assert.ok(texts["writing-skills"].includes('step1 [label="import fs"]'), "writing-skills anti-pattern example was stripped");
    // Whole-skill reads of large skills end with a pointer to section-wise loading;
    // small skills stay untouched.
    assert.ok(texts["brainstorming"].includes('section="outline"'), "large skill lost its section-loading hint");
    assert.ok(!texts["test-driven-development"].includes("Large skill:"), "small skill got a section-loading hint");
    console.log("token budget test passed");
})().catch((e) => { console.error(e.message || e); process.exit(1); });
