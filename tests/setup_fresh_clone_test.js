const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const packageVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "superpowers-fresh-setup."));

assert.strictEqual(
    fs.readFileSync(path.join(root, "scripts", "setup-runner.js"), "utf8"),
    fs.readFileSync(path.join(root, "out", "setup-runner.js"), "utf8"),
    "checked-in setup bundle must match the generated out/setup-runner.js"
);

function runSetup(args) {
    const setup = path.join(fixture, "scripts", "setup.js");
    return spawnSync(process.execPath, [setup, ...args], {
        cwd: fixture,
        encoding: "utf8",
        env: {
            ...process.env,
            HOME: path.join(fixture, "home"),
            APPDATA: path.join(fixture, "home", "AppData", "Roaming"),
            LOCALAPPDATA: path.join(fixture, "home", "AppData", "Local"),
            XDG_CONFIG_HOME: path.join(fixture, "home", ".config"),
        },
        timeout: 15000,
    });
}

try {
    fs.mkdirSync(path.join(fixture, "scripts"), { recursive: true });
    fs.copyFileSync(path.join(root, "scripts", "setup.js"), path.join(fixture, "scripts", "setup.js"));
    fs.copyFileSync(path.join(root, "scripts", "setup-runner.js"), path.join(fixture, "scripts", "setup-runner.js"));
    fs.copyFileSync(path.join(root, "scripts", "install.sh"), path.join(fixture, "scripts", "install.sh"));
    fs.copyFileSync(path.join(root, "package.json"), path.join(fixture, "package.json"));

    const printed = runSetup(["--print-config"]);
    assert.strictEqual(printed.status, 0, printed.stderr || printed.stdout);
    const config = JSON.parse(printed.stdout);
    const entry = config.mcpServers.superpowers;
    const packageSpec = `superpowers-mcp@${packageVersion}`;
    assert.ok(
        entry.command === "npx" || entry.command === "cmd.exe",
        "fresh-clone setup must emit a usable launch command"
    );
    const args = entry.command === "cmd.exe" ? entry.args.slice(4) : entry.args;
    assert.deepStrictEqual(args, ["-y", "--prefer-offline", packageSpec]);

    const preview = runSetup(["setup", "--target", "cursor", "--dry-run"]);
    assert.strictEqual(preview.status, 0, preview.stderr || preview.stdout);
    assert.match(preview.stdout, /Dry Run/);
    assert.match(preview.stdout, /Next: review the preview/);
    assert.match(preview.stdout, /Use list_skills/);

    const installer = spawnSync(
        "bash",
        [path.join(fixture, "scripts", "install.sh"), "--target", "cursor", "--dry-run"],
        {
            cwd: fixture,
            encoding: "utf8",
            env: {
                ...process.env,
                HOME: path.join(fixture, "home"),
                XDG_CONFIG_HOME: path.join(fixture, "home", ".config"),
            },
            timeout: 15000,
        }
    );
    assert.strictEqual(installer.status, 0, installer.stderr || installer.stdout);
    assert.match(installer.stdout, /Using local setup engine/);
    assert.match(installer.stdout, /Dry Run/);

    fs.unlinkSync(path.join(fixture, "scripts", "setup-runner.js"));
    const missingBundle = runSetup(["setup", "--target", "cursor", "--dry-run"]);
    assert.strictEqual(missingBundle.status, 1, "missing bundles must not make dry-run look successful");
    assert.match(missingBundle.stderr, /Setup bundle is missing/);

    console.log("fresh-clone setup test passed");
} finally {
    fs.rmSync(fixture, { recursive: true, force: true });
}
