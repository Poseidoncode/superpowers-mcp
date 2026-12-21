const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

if (process.platform === "win32") {
    const powershellInstaller = fs.readFileSync(path.join(__dirname, "..", "scripts", "install.ps1"), "utf8");
    assert.match(powershellInstaller, /if \(-not \$Bun\) \{ \$argsList \+= "--bun" \}/);
    console.log("install runner test passed (PowerShell forwarding verified statically)");
    process.exit(0);
}

const root = path.join(__dirname, "..");
const shellInstaller = fs.readFileSync(path.join(root, "scripts", "install.sh"), "utf8");
const powershellInstaller = fs.readFileSync(path.join(root, "scripts", "install.ps1"), "utf8");
const bin = fs.mkdtempSync(path.join(os.tmpdir(), "superpowers-install-runner."));

function writeRunner(name) {
    const file = path.join(bin, name);
    fs.writeFileSync(file, "#!/bin/sh\nprintf '%s\\n' \"$@\"\n", { mode: 0o755 });
}

try {
    writeRunner("bunx");
    const bun = spawnSync("/bin/bash", ["-s", "--", "--target", "cursor"], {
        input: shellInstaller,
        encoding: "utf8",
        env: { ...process.env, PATH: bin },
    });
    assert.strictEqual(bun.status, 0, bun.stderr || bun.error?.message || bun.stdout);
    assert.match(bun.stdout, /superpowers-mcp\nsetup\n--target\ncursor\n--bun\n$/);
    assert.match(powershellInstaller, /if \(-not \$Bun\) \{ \$argsList \+= "--bun" \}/);

    fs.unlinkSync(path.join(bin, "bunx"));
    writeRunner("npx");
    const npm = spawnSync("/bin/bash", ["-s", "--", "--target", "cursor"], {
        input: shellInstaller,
        encoding: "utf8",
        env: { ...process.env, PATH: bin },
    });
    assert.strictEqual(npm.status, 0, npm.stderr || npm.error?.message || npm.stdout);
    assert.match(npm.stdout, /-y\nsuperpowers-mcp\nsetup\n--target\ncursor\n$/);
    assert.ok(!npm.stdout.endsWith("--bun\n"));

    console.log("install runner test passed");
} finally {
    fs.rmSync(bin, { recursive: true, force: true });
}
