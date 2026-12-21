#!/usr/bin/env node
/**
 * Runs every test suite and reports all failures, not just the first.
 *
 * The previous `test` script chained the suites with `&&`, so a failure in an early
 * suite skipped every later one — a green-to-red signal depended on which suite
 * broke first, and a single regression could hide most of the suite.
 */

const { spawn, spawnSync } = require("child_process");
const os = require("os");
const fs = require("fs");
const path = require("path");

const REPO_ROOT = path.join(__dirname, "..");

const FAIL_ON_SKIP = process.argv.includes("--fail-on-skip");

// Resolve a bash binary so .sh suites also run on Windows (Git for Windows
// ships bash outside PATH). Returns null when no bash exists — .sh suites are
// then reported as SKIP, never as passed.
function resolveBash() {
    const candidates = ["bash"];
    if (process.platform === "win32") {
        candidates.push(
            "C:\\Program Files\\Git\\bin\\bash.exe",
            "C:\\Program Files (x86)\\Git\\bin\\bash.exe",
            "C:\\Program Files\\Git\\usr\\bin\\bash.exe"
        );
    }
    for (const bin of candidates) {
        try {
            const probe = spawnSync(bin, ["--version"], { stdio: "ignore", timeout: 30000 });
            if (!probe.error && probe.status === 0) return bin;
        } catch {
            // Try the next candidate.
        }
    }
    return null;
}

function havePwsh() {
    try {
        const probe = spawnSync("pwsh", ["--version"], { stdio: "ignore", timeout: 30000 });
        return !probe.error && probe.status === 0;
    } catch {
        return false;
    }
}

const BASH_BIN = resolveBash();
const HAVE_PWSH = havePwsh();

const SUITES = [
    // Slowest suite (~30s of server start-up waits) first, so concurrent runs overlap it with the rest.
    "tests/brainstorming/test-start-server-env-hosts.sh",
    "tests/brainstorming/test-start-server-upstream-parity.sh",
    "tests/brainstorming/test-helper-upstream-parity.js",
    "tests/brainstorming/test-start-server-lifecycle.js",
    "tests/brainstorming/test-start-server-concurrency.js",
    "tests/edge_cases_test.js",
    "tests/guide_sections_test.js",
    "tests/run_test.js",
    "tests/client_truncation_test.js",
    "tests/token_budget_test.js",
    "tests/version_consistency_test.js",
    "tests/skill_sections_test.js",
    "tests/scenario_routing_test.js",
    "tests/pipeline_catalog_test.js",
    "tests/brainstorm_server_test.js",
    "tests/prompts_compositions_test.js",
    "tests/upstream_sync_test.js",
    "tests/mcp_coverage_test.js",
    "tests/drift_test.js",
    "tests/setup_test.js",
    "tests/setup_fresh_clone_test.js",
    "tests/install_runner_test.js",
    "tests/robustness_test.js",
    "tests/executing-plans/test-task-start.sh",
    "tests/executing-plans/test-task-done.sh",
    "tests/executing-plans/test-executing-plans-upstream-parity.sh",
    "tests/sdd/test-sdd-workspace.sh",
    "tests/sdd/test-sdd-upstream-parity.sh",
    "tests/sdd/test-sdd-helper-paths.sh",
    "tests/sdd/test-no-dev-files-in-skills.sh",
    "tests/skill-size/test-skill-size.sh",
    "tests/writing-skills/test-render-graphs.sh",
    // Intentionally excluded: tests/perf_benchmark.js (timing benchmark, not a
    // pass/fail suite), tests/block_network.cjs (helper required by drift_test,
    // not standalone).
];

// PowerShell suites run under pwsh when it exists; when pwsh is missing they
// are reported as SKIP (not a pass, not a failure) so a green run on a
// pwsh-less machine never claims Windows coverage it did not run.
let psSuites = [];
try {
    psSuites = fs.readdirSync(path.join(REPO_ROOT, "tests", "powershell"))
        .filter((f) => f.startsWith("test-") && f.endsWith(".ps1"))
        .sort()
        .map((f) => `tests/powershell/${f}`);
} catch {
    psSuites = [];
}

const results = [];

// Suites are independent (temp dirs, random ports), so they run concurrently.
// Each suite's output is buffered and printed when it finishes, so logs never
// interleave. Windows defaults to serial because the bash suites are slow and
// timing-sensitive there. Override with --jobs N (--serial = --jobs 1).
function resolveJobs() {
    const idx = process.argv.indexOf("--jobs");
    if (idx !== -1) {
        const n = Number(process.argv[idx + 1]);
        if (!Number.isInteger(n) || n < 1) {
            console.error("run-tests: --jobs needs a positive integer");
            process.exit(2);
        }
        return n;
    }
    if (process.argv.includes("--serial") || process.platform === "win32") return 1;
    return Math.max(1, Math.min(4, os.cpus().length));
}
const JOBS = resolveJobs();

function skipResult(suite, note) {
    console.error(`\n⊘ ${suite} SKIPPED: ${note}\n`);
    return { suite, status: "SKIP", ms: 0, note };
}

function runSuite(suite) {
    return new Promise((resolve) => {
        const started = process.hrtime.bigint();
        let cmd;
        let args;
        if (suite.endsWith(".sh")) {
            if (!BASH_BIN) return resolve(skipResult(suite, "no bash available"));
            cmd = BASH_BIN;
            // A non-login Git Bash inherits PowerShell's Windows PATH, where
            // System32's find.exe/timeout.exe shadow GNU find/timeout. Login
            // startup puts /usr/bin first, matching an actual interactive Git
            // Bash session while the exec keeps the test on the selected script.
            args = process.platform === "win32"
                ? ["-lc", 'exec bash "$@"', "superpowers-test", suite]
                : [suite];
        } else if (suite.endsWith(".ps1")) {
            // Caller guarantees HAVE_PWSH; kept explicit so the SKIP path
            // stays the only way a ps1 suite is not executed.
            cmd = "pwsh";
            args = ["-NoProfile", "-File", suite];
        } else {
            cmd = process.execPath;
            args = [suite];
        }

        const chunks = [];
        let spawnError = null;
        let timedOut = false;
        const child = spawn(cmd, args, { cwd: REPO_ROOT, stdio: ["ignore", "pipe", "pipe"] });
        // This parity suite launches 300 Git Bash/sdd-workspace child processes
        // in its collision checks; MSYS process startup can take over six minutes
        // on Windows. Keep every other suite's 180-second hang guard unchanged.
        const timeoutMs =
            process.platform === "win32" && suite.endsWith("tests/sdd/test-sdd-upstream-parity.sh")
                ? 600000
                : 180000;
        const timer = setTimeout(() => { timedOut = true; child.kill("SIGKILL"); }, timeoutMs);
        child.stdout.on("data", (d) => chunks.push(d));
        child.stderr.on("data", (d) => chunks.push(d));
        child.on("error", (err) => { spawnError = err; });
        child.on("close", (status, signal) => {
            clearTimeout(timer);
            const ms = Number(process.hrtime.bigint() - started) / 1e6;
            process.stdout.write(Buffer.concat(chunks));
            // Differentiate the three failure modes: spawn failure (binary
            // missing), signal death (killed/timeout), and non-zero exit.
            if (spawnError) {
                console.error(`\n✗ ${suite} failed to spawn: ${spawnError.message}\n`);
                return resolve({ suite, status: "FAIL", code: null, signal: null, error: spawnError.message, ms });
            }
            if (signal) {
                console.error(`\n✗ ${suite} ${timedOut ? `timed out after ${timeoutMs / 1000}s` : `killed by signal ${signal}`} — continuing so every suite still runs\n`);
                return resolve({ suite, status: "FAIL", code: status, signal, error: null, ms });
            }
            const code = status === null ? 1 : status;
            if (code !== 0) console.error(`\n✗ ${suite} exited ${code} — continuing so every suite still runs\n`);
            resolve({ suite, status: code === 0 ? "PASS" : "FAIL", code, signal: null, error: null, ms });
        });
    });
}

async function runAll(suites) {
    const out = new Array(suites.length);
    let next = 0;
    async function worker() {
        while (next < suites.length) {
            const i = next++;
            out[i] = await runSuite(suites[i]);
        }
    }
    await Promise.all(Array.from({ length: Math.min(JOBS, suites.length) }, worker));
    return out;
}

(async () => {
    results.push(...(await runAll(SUITES)));
    if (HAVE_PWSH) {
        results.push(...(await runAll(psSuites)));
    } else {
        for (const suite of psSuites) results.push(skipResult(suite, "pwsh not available (not a pass)"));
    }
    report();
})();

function report() {
    console.log("\n================ test summary ================");
for (const { suite, status, ms } of results) {
    const mark = status === "PASS" ? "PASS" : status === "SKIP" ? "SKIP" : "FAIL";
    console.log(`  ${mark}  ${suite.padEnd(48)} ${ms.toFixed(0)}ms`);
}
const failed = results.filter((r) => r.status === "FAIL");
const skipped = results.filter((r) => r.status === "SKIP");
console.log(`==============================================`);
console.log(`  ${results.length - failed.length - skipped.length}/${results.length} suites passed${skipped.length > 0 ? ` (${skipped.length} skipped)` : ""}`);
if (skipped.length > 0) {
    console.log(`  skipped: ${skipped.map((s) => s.suite).join(", ")}`);
}
if (failed.length > 0) {
    console.error(`  failing: ${failed.map((f) => {
        if (f.error) return `${f.suite} (spawn: ${f.error})`;
        if (f.signal) return `${f.suite} (signal ${f.signal})`;
        return `${f.suite} (exit ${f.code})`;
    }).join(", ")}`);
    process.exit(1);
}
if (FAIL_ON_SKIP && skipped.length > 0) {
    console.error(`  skipped (fail-on-skip): ${skipped.map((s) => s.suite).join(", ")}`);
    process.exit(1);
}
}
