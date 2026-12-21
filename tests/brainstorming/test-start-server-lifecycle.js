const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { performance } = require("perf_hooks");
const { spawnSync } = require("child_process");

if (process.platform === "win32") {
    console.log("brainstorm start lifecycle test skipped on Windows");
    process.exit(0);
}

const root = path.join(__dirname, "..", "..");
const startScript = path.join(root, "skills", "brainstorming", "scripts", "start-server.sh");
const stopScript = path.join(root, "skills", "brainstorming", "scripts", "stop-server.sh");
const projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "brainstorm-lifecycle."));
const sessions = [];

function start() {
    const started = performance.now();
    const result = spawnSync("bash", [startScript, "--project-dir", projectDir, "--background"], {
        encoding: "utf8",
        timeout: 10000,
    });
    assert.strictEqual(result.status, 0, result.stderr || result.stdout);
    const info = JSON.parse(result.stdout.trim().split("\n").filter(Boolean)[0]);
    const sessionDir = path.dirname(info.state_dir);
    sessions.push(sessionDir);
    return { info, sessionDir, elapsedMs: performance.now() - started };
}

try {
    const first = start();
    assert.ok(first.elapsedMs < 1900, `start took ${first.elapsedMs.toFixed(0)}ms; expected readiness without a fixed 2s wait`);

    const firstPid = Number(fs.readFileSync(path.join(first.info.state_dir, "server.pid"), "utf8"));
    const second = start();
    assert.ok(fs.existsSync(path.join(first.info.state_dir, "server-stopped")), "replacement records the previous session as stopped");
    assert.ok(!fs.existsSync(path.join(first.info.state_dir, "server.pid")), "replacement removes the previous session PID file");
    assert.throws(() => process.kill(firstPid, 0), "previous server process should exit before replacement returns");

    const health = awaitableHealth(second.info.health_url);
    assert.strictEqual(health.ok, true, "replacement exposes a usable health endpoint");
    console.log(`brainstorm start lifecycle test passed (${first.elapsedMs.toFixed(0)}ms first start)`);
} finally {
    for (const session of sessions) {
        spawnSync("bash", [stopScript, session], { stdio: "ignore", timeout: 10000 });
    }
    fs.rmSync(projectDir, { recursive: true, force: true });
}

function awaitableHealth(url) {
    assert.ok(url && url.includes("/health?key="), "server info must include a health URL");
    const result = spawnSync(process.execPath, ["-e", `
        fetch(process.argv[1]).then(async (response) => {
          process.stdout.write(JSON.stringify({ ok: response.ok, body: await response.json() }));
        }).catch((error) => {
          console.error(error.message);
          process.exit(1);
        });
    `, url], { encoding: "utf8", timeout: 5000 });
    assert.strictEqual(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout);
    assert.strictEqual(parsed.body.ok, true, "health response must report ok");
    return parsed.body;
}
