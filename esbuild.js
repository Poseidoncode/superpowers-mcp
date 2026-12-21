const esbuild = require("esbuild");
const path = require("path");
const fs = require("fs");

const isProduction = process.argv.includes("--production");
const isWatch = process.argv.includes("--watch");

// Inject the package version at build time so the runtime banner can never drift
// from package.json (previously it was hardcoded in src/server.ts).
// Read the package version defensively: a corrupt or missing package.json
// must fail here with a clear message, not as a cryptic SyntaxError.
let pkg;
try {
    pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "package.json"), "utf8"));
} catch (err) {
    console.error(`esbuild.js: failed to read package.json: ${err.message}`);
    process.exit(1);
}

// Runs after every build — including each watch rebuild — so out/server.js and
// out/setup.js are always executable. The previous code only chmod'ed on the
// non-watch path, leaving watch-produced outputs non-executable (EACCES when run
// directly via the package's bin/CLI entry points).
// Fail fast when the version is missing: without this, String(undefined) bakes
// the literal "undefined" into the runtime banner and the drift goes unnoticed.
if (typeof pkg.version !== "string" || pkg.version.trim() === "") {
    console.error("esbuild.js: package.json has no usable \"version\" field; refusing to build with an undefined banner version.");
    process.exit(1);
}
const chmodPlugin = {
    name: "chmod-executables",
    setup(build) {
        build.onEnd((result) => {
            if (result.errors.length > 0) return;
            if (process.platform === "win32") return;
            // Anchored to __dirname: esbuild's cwd follows the invoking process
            // (npm scripts, watch mode, IDE tasks), so a relative "out/..."
            // path could chmod — or skip — files in the wrong directory.
            for (const execPath of [path.join(__dirname, "out", "server.js"), path.join(__dirname, "out", "setup.js")]) {
                if (fs.existsSync(execPath)) {
                    try {
                        fs.chmodSync(execPath, 0o755);
                    } catch (chmodErr) {
                        console.warn(`Warning: Failed to set executable permissions on ${execPath}:`, chmodErr);
                    }
                }
            }
        });
    },
};

const baseConfig = {
    bundle: true,
    minify: isProduction,
    sourcemap: !isProduction,
    platform: "node",
    // Keep in step with package.json engines (">=20"): a newer target could emit
    // syntax that crashes on the oldest supported Node.
    target: "node20",
    logLevel: "info",
    define: {
        __SUPERPOWERS_MCP_VERSION__: JSON.stringify(String(pkg.version)),
    },
    plugins: [chmodPlugin],
};



// Build MCP server (standalone node process)
const serverConfig = {
    ...baseConfig,
    entryPoints: ["src/server.ts"],
    // The real server bundle. out/server.js is a tiny launcher (below) that enables
    // Node's compile cache first, so this large bundle is compiled once and reused.
    outfile: path.join(__dirname, "out", "server-main.js"),
    // No "vscode" external — server has NO vscode dependency
    external: [],
    format: "cjs",
};

const launcherConfig = {
    ...baseConfig,
    entryPoints: ["src/launcher.ts"],
    outfile: path.join(__dirname, "out", "server.js"),
    external: ["./server-main.js"],
    format: "cjs",
    banner: {
        js: "#!/usr/bin/env node",
    },
};

const managerConfig = {
    ...baseConfig,
    entryPoints: ["src/skills-manager.ts"],
    outfile: path.join(__dirname, "out", "skills-manager.js"),
    format: "cjs",
};

const guideSectionsConfig = {
    ...baseConfig,
    entryPoints: ["src/guide-sections.ts"],
    outfile: path.join(__dirname, "out", "guide-sections.js"),
    format: "cjs",
};

const setupConfig = {
    ...baseConfig,
    entryPoints: ["src/setup-cli.ts"],
    outfile: path.join(__dirname, "out", "setup.js"),
    external: [],
    format: "cjs",
    banner: {
        js: "#!/usr/bin/env node",
    },
};

const setupRunnerConfig = {
    ...baseConfig,
    entryPoints: ["src/setup-runner.ts"],
    outfile: path.join(__dirname, "out", "setup-runner.js"),
    external: [],
    format: "cjs",
};

const packagedSetupRunnerConfig = {
    ...setupRunnerConfig,
    outfile: path.join(__dirname, "scripts", "setup-runner.js"),
};

async function build() {
    if (isWatch) {
        const contexts = await Promise.all([
            esbuild.context(serverConfig),
            esbuild.context(launcherConfig),
            esbuild.context(managerConfig),
            esbuild.context(guideSectionsConfig),
            esbuild.context(setupConfig),
            esbuild.context(setupRunnerConfig),
            esbuild.context(packagedSetupRunnerConfig),
        ]);
        await Promise.all(contexts.map((ctx) => ctx.watch()));
        console.log("Watching for changes across all targets...");
    } else {
        await Promise.all([
            esbuild.build(serverConfig),
            esbuild.build(launcherConfig),
            esbuild.build(managerConfig),
            esbuild.build(guideSectionsConfig),
            esbuild.build(setupConfig),
            esbuild.build(setupRunnerConfig),
            esbuild.build(packagedSetupRunnerConfig),
        ]);

        // Executable bits are set by the chmodPlugin onEnd hook above (covers both
        // watch and non-watch builds, so watch outputs are never left non-executable).
        console.log("Build complete.");
    }
}

build().catch((err) => {
    console.error(err);
    process.exit(1);
});
