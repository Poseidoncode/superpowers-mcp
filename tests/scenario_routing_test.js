// Scenario routing for the skill-composition prompt: multilingual keywords reach the
// same pipelines/recipes as English, and unmatched scenarios say so.
const { spawnSync } = require("child_process");
const path = require("path");
const assert = require("assert");

const server = path.join(__dirname, "..", "out", "server.js");

function prompt(scenario) {
    const child = spawnSync("node", [server], {
        input:
            JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "t", version: "1" } } }) + "\n" +
            JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n" +
            JSON.stringify({ jsonrpc: "2.0", id: 2, method: "prompts/get", params: { name: "skill-composition", arguments: { scenario } } }) + "\n",
        encoding: "utf8",
        timeout: 15000,
    });
    const line = child.stdout.split("\n").find((l) => l.includes('"id":2'));
    assert.ok(line, "no response");
    return JSON.parse(line).result.messages[0].content.text;
}

const focusOf = (scenario) => {
    const t = prompt(scenario);
    const m = /Recommended (Recipe|Pipeline) Focus:\*\* ([^\n]+)/.exec(t);
    return m ? m[2] : t.includes("No pipeline was auto-selected") ? "unmatched" : "none";
};

const cases = [
    // English behaviour is unchanged.
    ["fix a bug", /^Pipeline 2/],
    ["quick fix for a typo bug", /^Pipeline 5/],
    ["refactor the parser", /^Pipeline 3/],
    ["hotfix for the checkout crash", /^Production Hotfix/],
    ["renewal of the lease", "unmatched"],
    // Chinese (the case that used to route nowhere).
    ["修復登入頁面的 bug", /^Pipeline 2/],
    ["排查线上报错", /^Pipeline 2/],
    ["重構認證模組", /^Pipeline 3/],
    ["升级依赖并迁移到新版本", /^Pipeline 3/],
    ["新增匯出功能", /^Pipeline 1/],
    ["快速修復一個小問題", /^Pipeline 5/],
    ["搜尋太慢，需要優化", /^Performance Optimization/],
    ["這個專案用起來卡卡的", /^Performance Optimization/],
    ["畫面有點卡頓", /^Performance Optimization/],
    ["the UI gets stuck after login", /^Performance Optimization/],
    ["the server freezes under load", /^Performance Optimization/],
    ["the app is freezing intermittently", /^Performance Optimization/],
    ["處理 PR 的審查意見", /^Review Feedback Response/],
    ["做一個概念驗證", /^Spike/],
    ["繼續之前中斷的工作", /^Resume/],
    ["遗留代码的安全网", /^Pipeline 4/],
    // Japanese / Korean / Spanish / Portuguese.
    ["バグを修正する", /^Pipeline 2/],
    ["リファクタリングしたい", /^Pipeline 3/],
    ["성능 최적화", /^Performance Optimization/],
    ["necesito refactorizar el módulo", /^Pipeline 3/],
    ["corrigir um erro no login", /^Pipeline 2/],
    ["the editor feels laggy", /^Performance Optimization/],
    // Generic symptom words and CJK substrings must not hijack non-performance requests.
    ["I'm stuck on this bug", /^Pipeline 2/],
    ["freeze dependency versions and fix the lockfile", /^Pipeline 2/],
    ["디렉토리 구조 리팩토링", /^Pipeline 3/],
    ["컬렉션 리팩토링", /^Pipeline 3/],
    ["フラグを追加して新機能を実装", /^Pipeline 1/],
    ["렉이 너무 심해요", /^Performance Optimization/],
    ["ラグがひどい", /^Performance Optimization/],
    // No match is reported, not silent.
    ["hello there", "unmatched"],
];

for (const [scenario, expected] of cases) {
    const got = focusOf(scenario);
    if (expected instanceof RegExp) assert.ok(expected.test(got), `"${scenario}" -> "${got}", expected ${expected}`);
    else assert.strictEqual(got, expected, `"${scenario}" -> "${got}"`);
}
assert.strictEqual(focusOf(""), "none", "no scenario -> no focus line, no 'unmatched' note");
console.log(`scenario routing test passed (${cases.length} cases)`);
