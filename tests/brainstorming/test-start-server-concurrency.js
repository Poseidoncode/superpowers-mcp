const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

if (process.platform === "win32") {
    console.log("brainstorm start concurrency test skipped on Windows");
    process.exit(0);
}

const root = path.join(__dirname, "..", "..");
const startScript = path.join(root, "skills", "brainstorming", "scripts", "start-server.sh");
const stopScript = path.join(root, "skills", "brainstorming", "scripts", "stop-server.sh");
const projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "brainstorm-concurrent."));

function launch() {
    return new Promise((resolve, reject) => {
        const child = spawn("bash", [startScript, "--project-dir", projectDir, "--background"], {
            stdio: ["ignore", "pipe", "pipe"],
        });
        let stdout = "";
        let stderr = "";
        const timer = setTimeout(() => {
            child.kill("SIGKILL");
            reject(new Error("concurrent start timed out: " + stderr));
        }, 20000);
        child.stdout.on("data", (data) => { stdout += data.toString(); });
        child.stderr.on("data", (data) => { stderr += data.toString(); });
        child.once("error", reject);
        child.once("close", (code) => {
            clearTimeout(timer);
            if (code !== 0) {
                reject(new Error(`start exited ${code}: ${stderr || stdout}`));
                return;
            }
            const line = stdout.trim().split("\n").filter(Boolean).find((entry) => {
                try { return JSON.parse(entry).type === "server-started"; } catch { return false; }
            });
            assert.ok(line, "start must report server-started JSON");
            resolve(JSON.parse(line));
        });
    });
}

async function run() {
    const launches = await Promise.all([launch(), launch()]);
    const rootDir = path.join(projectDir, ".superpowers", "brainstorm");
    const sessions = fs.readdirSync(rootDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => path.join(rootDir, entry.name));
    let active = 0;
    let activeSession = "";
    for (const session of sessions) {
        const pidFile = path.join(session, "state", "server.pid");
        if (!fs.existsSync(pidFile)) continue;
        const pid = Number(fs.readFileSync(pidFile, "utf8").trim());
        try {
            process.kill(pid, 0);
            active++;
            activeSession = session;
        } catch {
            // A stale file is not a live companion.
        }
    }
    assert.strictEqual(active, 1, "concurrent starts must leave exactly one live companion");
    assert.ok(fs.existsSync(path.join(activeSession, "state", "server-info")), "active session has readiness state");
    assert.ok(!fs.existsSync(path.join(rootDir, ".start-lock")), "startup reservation is released after readiness");
    assert.ok(launches.every((info) => info.type === "server-started"), "both serialized starts report readiness");
    console.log("brainstorm start concurrency test passed");
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
}).finally(() => {
    const rootDir = path.join(projectDir, ".superpowers", "brainstorm");
    if (fs.existsSync(rootDir)) {
        for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            spawnSync("bash", [stopScript, path.join(rootDir, entry.name)], {
                stdio: "ignore",
                timeout: 10000,
            });
        }
    }
    fs.rmSync(projectDir, { recursive: true, force: true });
});
