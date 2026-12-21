// Version consistency: package.json is the source of truth. The README badges
// and package-lock.json are edited by hand at release time, so a missed file
// would ship a stale version. Fails with the list of files that disagree.
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const mismatches = [];

const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"));
if (lock.version !== version) mismatches.push(`package-lock.json: version ${lock.version}`);
if (lock.packages && lock.packages[""] && lock.packages[""].version !== version) {
    mismatches.push(`package-lock.json: packages[""].version ${lock.packages[""].version}`);
}

const readmes = fs.readdirSync(root).filter((f) => /^README(\.[A-Za-z-]+)?\.md$/.test(f));
assert.ok(readmes.length > 0, "no README files found");
for (const file of readmes) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const badge = text.match(/img\.shields\.io\/badge\/version-([^-\s)]+)-/);
    if (!badge) mismatches.push(`${file}: no version badge found`);
    else if (badge[1] !== version) mismatches.push(`${file}: badge ${badge[1]}`);
    const npxSpec = `"args": ["-y", "--prefer-offline", "superpowers-mcp@${version}"]`;
    const bunSpec = `"args": ["superpowers-mcp@${version}"]`;
    if (!text.includes(npxSpec)) mismatches.push(`${file}: stale npx launch example`);
    if (!text.includes(bunSpec)) mismatches.push(`${file}: stale bunx launch example`);
}

const desktopGuide = fs.readFileSync(path.join(root, "docs", "desktop-setup.md"), "utf8");
if (!desktopGuide.includes(`superpowers-mcp@${version}`)) {
    mismatches.push("docs/desktop-setup.md: stale launch example");
}

assert.strictEqual(mismatches.length, 0, `package.json is ${version}, but:\n  ${mismatches.join("\n  ")}`);
console.log(`version consistency test passed (${version}, ${readmes.length} READMEs)`);
