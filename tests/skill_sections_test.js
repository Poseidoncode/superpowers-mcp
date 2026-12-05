// Section-wise skill loading: read_skill(section=...) returns an outline or only
// the requested sections, reports unknown sections, and loses no content.
const { spawn } = require("child_process");
const path = require("path");
const assert = require("assert");

const serverPath = path.join(__dirname, "..", "out", "server.js");

function rpc(calls) {
    return new Promise((resolve, reject) => {
        const server = spawn("node", [serverPath], { env: { ...process.env } });
        const results = {};
        let buffer = "";
        const timeout = setTimeout(() => { server.kill(); reject(new Error("timed out")); }, 30000);
        server.stdout.on("data", (d) => {
            buffer += d.toString();
            const lines = buffer.split("\n");
            buffer = lines.pop();
            for (const line of lines) {
                let r;
                try { r = JSON.parse(line); } catch { continue; }
                if (r.id >= 10) {
                    results[r.id - 10] = r;
                    if (Object.keys(results).length === calls.length) { clearTimeout(timeout); server.kill(); resolve(calls.map((_, i) => results[i])); }
                }
            }
        });
        server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "sections", version: "1" } } }) + "\n");
        server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
        calls.forEach((args, i) => {
            server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 10 + i, method: "tools/call", params: { name: "read_skill", arguments: args } }) + "\n");
        });
    });
}

const text = (r) => r.result.content[0].text;

(async () => {
    const [full, outline, bad, both, badType] = await rpc([
        { skill_name: "brainstorming" },
        { skill_name: "brainstorming", section: "outline" },
        { skill_name: "brainstorming", section: "no-such-section" },
        { skill_name: "brainstorming", section: "outline", reference: "x" },
        { skill_name: "brainstorming", section: 5 },
    ]);

    // Outline lists slugs with sizes and is far smaller than the skill.
    const outlineText = text(outline);
    assert.ok(outlineText.includes("— outline"), "outline header");
    assert.ok(outlineText.includes("`preamble`"), "preamble listed");
    assert.ok(outlineText.length < text(full).length / 4, `outline (${outlineText.length}) should be <25% of full (${text(full).length})`);

    const slugs = [...outlineText.matchAll(/^- `([^`]+)` — .* \((\d+) chars\)$/gm)].map((m) => ({ slug: m[1], chars: Number(m[2]) }));
    assert.ok(slugs.length >= 3, "outline has several sections");
    assert.strictEqual(new Set(slugs.map((s) => s.slug)).size, slugs.length, "slugs unique");

    // Sections are lossless: sizes add up to (nearly) the whole skill body.
    const sum = slugs.reduce((n, s) => n + s.chars, 0);
    const fullChars = Number(/Full skill: (\d+) chars/.exec(outlineText)[1]);
    assert.ok(sum >= fullChars * 0.97 && sum <= fullChars, `sections (${sum}) must cover the skill (${fullChars})`);

    // Loading two sections returns exactly those, in order, and is smaller than the whole.
    const pick = slugs.slice(1, 3).map((s) => s.slug).join(",");
    const [part] = await rpc([{ skill_name: "brainstorming", section: pick }]);
    const partText = text(part);
    assert.ok(partText.startsWith(`# Skill: brainstorming — section: ${pick.replace(",", ", ")}`), "section header");
    assert.ok(partText.length < text(full).length / 2, "partial load is smaller than the whole skill");

    // Errors are client-safe and helpful.
    assert.ok(bad.error && /Available sections:/.test(bad.error.message), "unknown section lists available slugs");
    assert.ok(both.error && /either reference or section/.test(both.error.message), "reference+section rejected");
    assert.ok(badType.error && /section must be a string/.test(badType.error.message), "non-string section rejected");

    console.log(`skill sections test passed (outline ${outlineText.length} chars vs full ${text(full).length})`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
