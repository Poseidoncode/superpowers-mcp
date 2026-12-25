/**
 * Superpowers MCP - Universal Global Setup & Configuration Engine
 * Supports: macOS, Windows, Linux
 * Targets: GitHub Copilot (VS Code / VS Code Insiders), Cursor, Hermes Desktop, Kimi Work,
 *          Claude Desktop, Devin Desktop, Antigravity, Pi Desktop, QwenPaw, Cline,
 *          Kilo Code, Qoder, Kiro, Trae, LM Studio, Roo Code (VS Code Desktop), Codex,
 *          OpenClaw, Goose
 */

import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import * as crypto from "crypto";

export type JsonFormatType = "json-servers" | "json-mcpServers" | "json-mcp";

export interface HarnessConfig {
    name: string;
    aliases: string[];
    getConfigPath: (platform: string, homeDir: string, appData?: string, localAppData?: string) => string;
    type: JsonFormatType | "yaml" | "toml";
    defaultConfig: (cmd: string, args: string[]) => Record<string, unknown>;
    // Optional explicit container path for JSON configs, e.g. ["mcp", "servers"]
    // for OpenClaw (mcp.servers.superpowers). When set, discovery, creation,
    // and removal are confined to this path instead of the format-conventional
    // root key.
    serverPath?: string[];
    // YAML profile: "mcp" writes mcp_servers.<name> with command/args (default),
    // "goose" writes extensions.<name> with name/cmd/args/type (goose CLI/Desktop).
    yamlProfile?: "mcp" | "goose";
}

/**
 * Platform config-home honoring $XDG_CONFIG_HOME with a ~/.config fallback.
 * Every Unix-style config path below resolves through this helper so an
 * XDG-based layout is respected instead of being silently ignored.
 */
export function xdgConfigHome(homeDir: string): string {
    const xdg = process.env.XDG_CONFIG_HOME;
    if (xdg && xdg.trim() !== "") {
        // A relative or `~`-prefixed value cannot anchor config paths; fail
        // closed instead of resolving it against an unpredictable cwd.
        if (xdg.startsWith("~") || !path.isAbsolute(xdg)) {
            throw new Error(`XDG_CONFIG_HOME must be an absolute path, got: ${xdg}`);
        }
        return xdg;
    }
    return path.join(homeDir, ".config");
}

export const HARNESS_CONFIGS: Record<string, HarnessConfig> = {
    lmstudio: {
        name: "LM Studio",
        aliases: ["lmstudio", "lm-studio"],
        getConfigPath: (_platform, homeDir) => path.join(homeDir, ".lmstudio", "mcp.json"),
        type: "json-mcpServers",
        defaultConfig: (command, args) => ({ command, args }),
    },
    roo: {
        name: "Roo Code (VS Code Desktop)",
        aliases: ["roo", "roo-code", "roocode"],
        getConfigPath: (platform, homeDir, appData) => {
            const base = platform === "win32"
                ? appData || path.join(homeDir, "AppData", "Roaming")
                : platform === "darwin"
                    ? path.join(homeDir, "Library", "Application Support")
                    : xdgConfigHome(homeDir);
            return path.join(base, "Code", "User", "globalStorage", "rooveterinaryinc.roo-cline", "settings", "mcp_settings.json");
        },
        type: "json-mcpServers",
        defaultConfig: (command, args) => ({ command, args }),
    },
    copilot: {
        name: "GitHub Copilot (VS Code)",
        aliases: ["vscode", "code", "copilot"],
        getConfigPath: (platform, homeDir, appData, _localAppData) => {
            if (platform === "win32") {
                return path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Code", "User", "mcp.json");
            } else if (platform === "darwin") {
                return path.join(homeDir, "Library", "Application Support", "Code", "User", "mcp.json");
            } else {
                return path.join(xdgConfigHome(homeDir), "Code", "User", "mcp.json");
            }
        },
        type: "json-servers", // VS Code uses "servers" instead of "mcpServers"
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
            type: "stdio",
        }),
    },
    "copilot-insiders": {
        name: "GitHub Copilot (VS Code Insiders)",
        aliases: ["vscode-insiders", "code-insiders", "insiders", "insider", "vscode-insider", "code-insider", "copilot-insider"],
        getConfigPath: (platform, homeDir, appData, _localAppData) => {
            if (platform === "win32") {
                return path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Code - Insiders", "User", "mcp.json");
            } else if (platform === "darwin") {
                return path.join(homeDir, "Library", "Application Support", "Code - Insiders", "User", "mcp.json");
            } else {
                return path.join(xdgConfigHome(homeDir), "Code - Insiders", "User", "mcp.json");
            }
        },
        type: "json-servers", // VS Code uses "servers" instead of "mcpServers"
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
            type: "stdio",
        }),
    },
    cursor: {
        name: "Cursor",
        aliases: ["cursor"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".cursor", "mcp.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    hermes: {
        name: "Hermes Desktop / Agent",
        aliases: ["hermes", "hermes-desktop"],
        getConfigPath: (platform, homeDir, _appData, localAppData) => {
            if (platform === "win32") {
                const base = localAppData || path.join(homeDir, "AppData", "Local");
                return path.join(base, "hermes", "config.yaml");
            }
            return path.join(homeDir, ".hermes", "config.yaml");
        },
        type: "yaml",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    kimi: {
        name: "Kimi Work / Kimi Code",
        aliases: ["kimi", "kimi-work", "kimi-code"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".kimi-code", "mcp.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    claude: {
        name: "Claude Desktop",
        aliases: ["claude", "claude-desktop"],
        getConfigPath: (platform, homeDir, appData) => {
            if (platform === "win32") {
                return path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Claude", "claude_desktop_config.json");
            } else if (platform === "darwin") {
                return path.join(homeDir, "Library", "Application Support", "Claude", "claude_desktop_config.json");
            } else {
                return path.join(xdgConfigHome(homeDir), "Claude", "claude_desktop_config.json");
            }
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    devin: {
        name: "Devin Desktop (formerly Windsurf)",
        aliases: ["devin", "devin-desktop", "windsurf", "codeium"],
        getConfigPath: (platform, homeDir, appData) => {
            // The devin CLI keeps its config under the platform's config home; on
            // Windows that is %APPDATA% (mirroring the other JSON targets) rather than
            // ~/.config. The Windsurf/Codeium path is home-relative on every platform.
            const configHome = platform === "win32" ? appData || path.join(homeDir, "AppData", "Roaming") : xdgConfigHome(homeDir);
            const devinCliPath = path.join(configHome, "devin", "mcp_config.json");
            if (fs.existsSync(devinCliPath)) {
                return devinCliPath;
            }
            return path.join(homeDir, ".codeium", "windsurf", "mcp_config.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    antigravity: {
        name: "Antigravity (Google DeepMind)",
        aliases: ["antigravity", "agy", "gemini"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".gemini", "config", "mcp_config.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    "pi-desktop": {
        name: "Pi Desktop / Pi Agent",
        aliases: ["pi-desktop", "pi", "pi-agent"],
        getConfigPath: (platform, homeDir, appData) => {
            if (platform === "win32") {
                const appDataPi = path.join(appData || path.join(homeDir, "AppData", "Roaming"), ".pi", "agent", "mcp.json");
                if (fs.existsSync(appDataPi)) return appDataPi;
                const userPiAgent = path.join(homeDir, ".pi", "agent", "mcp.json");
                if (fs.existsSync(userPiAgent)) return userPiAgent;
                const userPi = path.join(homeDir, ".pi", "mcp.json");
                if (fs.existsSync(userPi)) return userPi;
                return userPiAgent;
            }
            const agentPath = path.join(homeDir, ".pi", "agent", "mcp.json");
            if (fs.existsSync(agentPath)) return agentPath;
            const rootPath = path.join(homeDir, ".pi", "mcp.json");
            if (fs.existsSync(rootPath)) return rootPath;
            return agentPath;
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    qwenpaw: {
        name: "QwenPaw (Personal Agent Workstation)",
        aliases: ["qwenpaw", "qwen-paw", "copaw"],
        getConfigPath: (_platform, homeDir) => {
            const qwenPath = path.join(homeDir, ".qwenpaw", "config.json");
            if (fs.existsSync(qwenPath)) return qwenPath;
            const legacyPath = path.join(homeDir, ".copaw", "config.json");
            if (fs.existsSync(legacyPath)) return legacyPath;
            return qwenPath;
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    cline: {
        name: "Cline (VS Code / CLI)",
        aliases: ["cline", "claude-dev"],
        getConfigPath: (platform, homeDir, appData) => {
            let globalStoragePath = "";
            if (platform === "win32") {
                globalStoragePath = path.join(
                    appData || path.join(homeDir, "AppData", "Roaming"),
                    "Code",
                    "User",
                    "globalStorage",
                    "saoudrizwan.claude-dev",
                    "settings",
                    "cline_mcp_settings.json"
                );
            } else if (platform === "darwin") {
                globalStoragePath = path.join(
                    homeDir,
                    "Library",
                    "Application Support",
                    "Code",
                    "User",
                    "globalStorage",
                    "saoudrizwan.claude-dev",
                    "settings",
                    "cline_mcp_settings.json"
                );
            } else {
                globalStoragePath = path.join(
                    xdgConfigHome(homeDir),
                    "Code",
                    "User",
                    "globalStorage",
                    "saoudrizwan.claude-dev",
                    "settings",
                    "cline_mcp_settings.json"
                );
            }
            if (fs.existsSync(globalStoragePath)) return globalStoragePath;
            const cliPath = path.join(homeDir, ".cline", "data", "settings", "cline_mcp_settings.json");
            if (fs.existsSync(cliPath)) return cliPath;
            return globalStoragePath;
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    kilo: {
        name: "Kilo Code",
        aliases: ["kilo", "kilocode", "kilo-code"],
        getConfigPath: (platform, homeDir, appData) => {
            // Windows keeps the config under %APPDATA% (mirroring the other
            // VS Code-family JSON targets) rather than ~/.config.
            if (platform === "win32") {
                const base = appData || path.join(homeDir, "AppData", "Roaming");
                const winJsonc = path.join(base, "Kilo", "kilo.jsonc");
                if (fs.existsSync(winJsonc)) return winJsonc;
                const winJson = path.join(base, "Kilo", "kilo.json");
                if (fs.existsSync(winJson)) return winJson;
                return winJsonc;
            }
            const jsoncPath = path.join(xdgConfigHome(homeDir), "kilo", "kilo.jsonc");
            if (fs.existsSync(jsoncPath)) return jsoncPath;
            const jsonPath = path.join(xdgConfigHome(homeDir), "kilo", "kilo.json");
            if (fs.existsSync(jsonPath)) return jsonPath;
            return jsoncPath;
        },
        type: "json-mcp",
        defaultConfig: (cmd, args) => ({
            type: "local",
            command: [cmd, ...args],
            enabled: true,
        }),
    },
    qoder: {
        name: "Qoder",
        aliases: ["qoder"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".qoder", "settings.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    kiro: {
        name: "Kiro",
        aliases: ["kiro", "kiro-code"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".kiro", "settings", "mcp.json");
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    trae: {
        name: "Trae",
        aliases: ["trae"],
        getConfigPath: (platform, homeDir, appData) => {
            if (platform === "win32") {
                const standard = path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Trae", "User", "mcp.json");
                if (fs.existsSync(standard)) return standard;
                const cn = path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Trae CN", "User", "mcp.json");
                if (fs.existsSync(cn)) return cn;
                return standard;
            } else if (platform === "darwin") {
                const standard = path.join(homeDir, "Library", "Application Support", "Trae", "User", "mcp.json");
                if (fs.existsSync(standard)) return standard;
                const cn = path.join(homeDir, "Library", "Application Support", "Trae CN", "User", "mcp.json");
                if (fs.existsSync(cn)) return cn;
                return standard;
            } else {
                const standard = path.join(xdgConfigHome(homeDir), "Trae", "User", "mcp.json");
                if (fs.existsSync(standard)) return standard;
                const cn = path.join(xdgConfigHome(homeDir), "Trae CN", "User", "mcp.json");
                if (fs.existsSync(cn)) return cn;
                return standard;
            }
        },
        type: "json-mcpServers",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    codex: {
        name: "Codex",
        aliases: ["codex"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".codex", "config.toml");
        },
        type: "toml",
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    openclaw: {
        name: "OpenClaw",
        aliases: ["openclaw", "open-claw"],
        getConfigPath: (_platform, homeDir) => {
            return path.join(homeDir, ".openclaw", "openclaw.json");
        },
        type: "json-mcpServers",
        serverPath: ["mcp", "servers"],
        defaultConfig: (cmd, args) => ({
            command: cmd,
            args: args,
        }),
    },
    goose: {
        name: "Goose",
        aliases: ["goose"],
        getConfigPath: (platform, homeDir, appData) => {
            if (platform === "win32") {
                return path.join(appData || path.join(homeDir, "AppData", "Roaming"), "Block", "goose", "config", "config.yaml");
            }
            return path.join(xdgConfigHome(homeDir), "goose", "config.yaml");
        },
        type: "yaml",
        yamlProfile: "goose",
        defaultConfig: (cmd, args) => ({
            cmd: cmd,
            args: args,
        }),
    },
};

/**
 * Root key candidates for JSON configurations, in preference order. A file may use
 * any of them for the same purpose, so all are inspected before deciding where the
 * superpowers entry belongs.
 */
export const JSON_SERVER_ROOT_KEYS = ["mcpServers", "servers", "mcp"] as const;

/**
 * Checks if a value is a non-null plain object (not an Array, Date, Buffer, etc.).
 */
export function isPlainObject(val: unknown): val is Record<string, unknown> {
    return Object.prototype.toString.call(val) === "[object Object]";
}

/**
 * Strips comments and trailing commas to tolerate JSONC formatted configurations (e.g. VS Code).
 * Implemented as a deterministic O(N) single-pass scanner to eliminate polynomial ReDoS (CWE-1333).
 */
export function stripJsonComments(content: string, skipFastPath = false): string {
    if (!content) {
        return "";
    }

    // 若未明確略過且原內容已是標準合法 JSON（無註解與尾隨逗號），直接直通返回，零開銷
    if (!skipFastPath) {
        try {
            JSON.parse(content);
            return content;
        } catch (_parseErr: unknown) {
            // 含註解或尾隨逗號，走單趟線性掃描器
        }
    }

    const len = content.length;
    const output: string[] = [];

    let inString = false;
    let isEscaped = false;
    let inSingleComment = false;
    let inMultiComment = false;
    let lastCommaIndex = -1;

    for (let i = 0; i < len; i++) {
        const ch = content[i];
        const next = i + 1 < len ? content[i + 1] : "";

        if (inSingleComment) {
            if (ch === "\n" || ch === "\r") {
                inSingleComment = false;
                output.push(ch);
            }
            continue;
        }

        if (inMultiComment) {
            if (ch === "*" && next === "/") {
                inMultiComment = false;
                i++; // Skip '/'
            }
            continue;
        }

        if (inString) {
            output.push(ch);
            if (isEscaped) {
                isEscaped = false;
            } else if (ch === "\\") {
                isEscaped = true;
            } else if (ch === '"') {
                inString = false;
            }
            continue;
        }

        // Not in comment or string
        if (ch === '"') {
            inString = true;
            isEscaped = false;
            lastCommaIndex = -1;
            output.push(ch);
            continue;
        }

        if (ch === "/" && next === "/") {
            inSingleComment = true;
            i++; // Skip next '/'
            continue;
        }

        if (ch === "/" && next === "*") {
            inMultiComment = true;
            i++; // Skip next '*'
            continue;
        }

        // Handle trailing commas. A comma is only a *trailing*-comma candidate
        // when it follows a value: a leading comma (`{,}`) or a doubled comma
        // (`[1,,2]`) is invalid JSON and must NOT be silently repaired — leave
        // the comma in place so JSON.parse fails loudly instead of masking a
        // corrupt config file.
        if (ch === ",") {
            let prev = -1;
            for (let k = output.length - 1; k >= 0; k--) {
                const c = output[k];
                if (c !== " " && c !== "\t" && c !== "\n" && c !== "\r") {
                    prev = k;
                    break;
                }
            }
            const prevCh = prev === -1 ? "" : output[prev];
            if (prevCh !== "" && prevCh !== "{" && prevCh !== "[" && prevCh !== ",") {
                lastCommaIndex = output.length;
            } else {
                lastCommaIndex = -1;
            }
            output.push(ch);
            continue;
        }

        if (ch === "}" || ch === "]") {
            if (lastCommaIndex !== -1) {
                output[lastCommaIndex] = " ";
                lastCommaIndex = -1;
            }
            output.push(ch);
            continue;
        }

        if (ch !== " " && ch !== "\t" && ch !== "\n" && ch !== "\r") {
            // Any non-whitespace character other than } or ] resets lastCommaIndex
            lastCommaIndex = -1;
        }

        output.push(ch);
    }

    // An unterminated block comment at EOF: treat the tail as a comment
    // (tolerant JSONC parsing, matching VS Code jsonc-parser). This does not
    // mask data corruption — comment text carries no data, and any truncated
    // JSON structure still fails loudly in JSON.parse downstream.
    return output.join("");
}

/**
 * True when the content contains `//` or block-comment markers outside string
 * literals. Single linear scan (same ReDoS discipline as stripJsonComments).
 */
function containsJsonComments(content: string): boolean {
    let inString = false;
    let isEscaped = false;
    for (let i = 0; i < content.length; i++) {
        const ch = content[i];
        if (inString) {
            if (isEscaped) {
                isEscaped = false;
            } else if (ch === "\\") {
                isEscaped = true;
            } else if (ch === '"') {
                inString = false;
            }
            continue;
        }
        if (ch === '"') {
            inString = true;
            continue;
        }
        if (ch === "/" && (content[i + 1] === "/" || content[i + 1] === "*")) {
            return true;
        }
    }
    return false;
}

/**
 * True when the content uses JSONC-only syntax (comments or trailing commas)
 * that the JSON rewrite drops (L2). A native parse is tried first so valid
 * plain JSON never scans twice; a trailing-comma-only file fails the native
 * parse but survives the sanitized one, which containsJsonComments alone would
 * miss (it only recognizes comment markers).
 */
function containsJsoncSyntax(content: string): boolean {
    if (!content || content.trim() === "") return false;
    try {
        JSON.parse(content);
        return false;
    } catch {
        try {
            JSON.parse(stripJsonComments(content, true));
            return true;
        } catch {
            return false;
        }
    }
}

/** Single whitespace character test, mirroring the `\s` class used by the YAML patterns. */
const WHITESPACE_CHAR = /\s/;

/**
 * Detects a bare YAML mapping key, optionally followed by a comment, in one
 * linear pass. The old `/:\s*(?:#.*)?$/` pattern backtracked over attacker-
 * controlled lines; this state machine preserves its line-level recognition
 * without running a regular expression over the entire input.
 */
function isBareYamlMappingKey(line: string): boolean {
    let afterColon = false;
    let inComment = false;
    for (let i = 0; i < line.length; i++) {
        const character = line[i];
        if (inComment) {
            // `.*` in the former pattern could not cross a line break. If one
            // occurs before the end, discard this candidate but keep scanning
            // for a later colon that may independently form a bare key.
            if (LINE_BREAK.test(character)) {
                inComment = false;
                afterColon = false;
            }
            continue;
        }
        if (character === ":") {
            afterColon = true;
        } else if (afterColon && WHITESPACE_CHAR.test(character)) {
            continue;
        } else if (afterColon && character === "#") {
            inComment = true;
        } else {
            afterColon = false;
        }
    }
    return afterColon || inComment;
}

/**
 * Returns a YAML line's trailing inline comment, including the whitespace run directly
 * before it (e.g. `"  superpowers: # note"` -> `" # note"`), or an empty string when the
 * line has no inline comment.
 *
 * Implemented as a single linear scan because the equivalent unanchored pattern with a
 * leading quantifier backtracks quadratically on lines padded with long whitespace runs.
 */
function extractInlineComment(line: string): string {
    // String-aware scan: a `#` inside a single- or double-quoted scalar
    // (e.g. `command: "a#b"`) is data, not a comment (L17). Backslash
    // escapes are honored inside double-quoted scalars so an escaped quote
    // does not end the string early. A `#` only starts a comment when the
    // previous character is whitespace (YAML comment rule, see also L5).
    let quote: string | null = null;
    let isEscaped = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quote !== null) {
            if (isEscaped) {
                isEscaped = false;
            } else if (quote === '"' && ch === "\\") {
                isEscaped = true;
            } else if (ch === quote) {
                quote = null;
            }
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            continue;
        }
        if (ch !== "#" || i === 0 || !WHITESPACE_CHAR.test(line[i - 1])) continue;
        let start = i - 1;
        while (start > 0 && WHITESPACE_CHAR.test(line[start - 1])) start--;
        return line.slice(start);
    }
    return "";
}

/**
 * Single pass over a whitespace run for the managed-entry scanner below.
 * Sticky (`y`) so `exec` only ever matches at `lastIndex`: with plain `g` a miss
 * resumes scanning at the next index, which would let the scanner jump straight
 * over the very character it was asked to inspect. A lone `\s+` has nothing
 * after it, so it cannot backtrack either.
 */
const YAML_SPACE_RUN = /\s+/y;

function skipYamlSpaces(text: string, from: number): number {
    YAML_SPACE_RUN.lastIndex = from;
    const run = YAML_SPACE_RUN.exec(text);
    return run === null ? from : from + run[0].length;
}

// A lone `\r` or Unicode line separator can survive the /\r?\n/ split that
// produced a line, and the old `.*` comment tail could not cross one either.
const LINE_BREAK = /[\n\r\u2028\u2029]/;

/**
 * Detects the file's dominant newline convention (L16). Lines are split on
 * /\r?\n/, which cannot round-trip a file with mixed endings: reassembling
 * with a single convention normalizes every line. Counting (rather than
 * presence-testing) keeps churn minimal — a file with one stray CRLF among
 * LFs stays LF — and pure-CRLF / pure-LF files keep their convention exactly.
 * A fully mixed file still normalizes to the majority convention; per-line
 * ending preservation would require tracking each line's terminator.
 */
function detectEol(content: string): string {
    let crlf = 0;
    let lf = 0;
    for (let i = 0; i < content.length; i++) {
        if (content[i] === "\n") {
            if (i > 0 && content[i - 1] === "\r") crlf++;
            else lf++;
        }
    }
    return crlf > lf ? "\r\n" : "\n";
}

/**
 * Serializes a JSON value using the file's dominant newline convention (L1):
 * a CRLF config must not have every line rewritten to LF by an update.
 */
function stringifyJsonWithEol(value: unknown, existingContent: string): string {
    const text = JSON.stringify(value, null, 2);
    const eol = existingContent ? detectEol(existingContent) : "\n";
    return (eol === "\n" ? text : text.split("\n").join(eol)) + eol;
}

/**
 * Matches one managed `superpowers:` child entry and returns its indentation
 * ("" at column 0), or null when the line is not such an entry.
 *
 * Replaces the `managedEntryPattern` regex (CodeQL js/polynomial-redos #9/#10).
 * `/^(\s*)["']?superpowers["']?\s*:\s*(?:\{[ \t]*\})?\s*(?:#.*)?$/` put an
 * optional `{…}` group between two `\s*` runs, so a line that could not be
 * completed — an ordinary `superpowers:` followed by a long space run and one
 * stray character — forced the engine to retry every possible split of that
 * run: O(n²). Measured 44 s for a single 320 KB line, i.e. a config file the
 * user edited could hang the setup. Each index below is visited at most once,
 * so matching is O(n) and backtrack-free, keeping the anchored-pattern
 * discipline the rest of this file documents.
 */
function managedEntryIndent(line: string): string | null {
    const indentEnd = skipYamlSpaces(line, 0);
    let pos = indentEnd;
    // Opening and closing quotes must match: `"superpowers'` is not a valid
    // YAML key and must not be treated as the managed entry (L4).
    const openQuote = line[pos] === '"' || line[pos] === "'" ? line[pos] : null;
    if (openQuote !== null) pos++;
    if (!line.startsWith("superpowers", pos)) return null;
    pos += "superpowers".length;
    if (openQuote !== null) {
        if (line[pos] !== openQuote) return null;
        pos++;
    } else if (line[pos] === '"' || line[pos] === "'") {
        return null;
    }
    pos = skipYamlSpaces(line, pos);
    if (line[pos] !== ":") return null;
    pos = skipYamlSpaces(line, pos + 1);
    // Inline flow mapping: without recognizing `superpowers: {}` (or the
    // single-line `superpowers: {command: ...}` form) the updater is blind to
    // it and install appends a second `superpowers:` beside it — a duplicate
    // key that YAML resolves last-wins, silently dropping the entry.
    if (line[pos] === "{") {
        let end = pos + 1;
        let quote: string | null = null;
        while (end < line.length) {
            const ch = line[end];
            if (quote) {
                // Backslash escapes are honored inside double-quoted scalars
                // so an escaped quote does not end the string early and a
                // `}` inside the string does not close the flow map (L6).
                // Single-quoted YAML scalars have no backslash escapes.
                if (quote === '"' && ch === "\\") {
                    end += 2;
                    continue;
                }
                if (ch === quote) quote = null;
            } else if (ch === '"' || ch === "'") {
                quote = ch;
            } else if (ch === "}") {
                break;
            }
            end++;
        }
        if (end >= line.length) return null;
        pos = skipYamlSpaces(line, end + 1);
    }
    // Only an inline comment may follow; the rest of the line must be consumed.
    // A `#` only starts a comment after whitespace: `superpowers:#foo` is a
    // plain scalar line, not a managed entry with a comment (L5).
    if (pos !== line.length) {
        if (line[pos] !== "#" || !WHITESPACE_CHAR.test(line[pos - 1]) || LINE_BREAK.test(line.slice(pos + 1))) return null;
    }
    return line.slice(0, indentEnd);
}

/**
 * Parses simple YAML to locate/inject mcp_servers.superpowers safely without external dependencies.
 */
export function updateYamlConfig(existingContent: string, cmd: string, args: string[], remove = false, yamlProfile: "mcp" | "goose" = "mcp"): string {
    // Profile selects the managed root and entry shape. "mcp" (Hermes-style)
    // owns command/args under mcp_servers.<name>; "goose" owns cmd/args/type
    // under extensions.<name> and deliberately preserves the user's name,
    // enabled, timeout, and envs (same philosophy as the JSON updater's enabled/disabled
    // preservation: never flip a switch the user set explicitly).
    const spec = yamlProfile === "goose"
        ? {
            rootKey: "extensions",
            // name is create-only default ("Superpowers"): user renames are preserved
            // on update via keptChildren, same as enabled/timeout/envs.
            ownedKeys: ["cmd", "args", "type"],
            // Owned keys first: an update replays them ahead of the user's
            // preserved keys, so emitting them in this order makes a re-run
            // byte-identical (create -> update -> update, not create -> reorder).
            freshEntry: (indent: string, c: string, a: string[]): string[] => [
                `${indent}superpowers:`,
                `${indent}${indent}cmd: ${JSON.stringify(c)}`,
                `${indent}${indent}args: ${JSON.stringify(a)}`,
                `${indent}${indent}type: stdio`,
                `${indent}${indent}name: "Superpowers"`,
                `${indent}${indent}enabled: true`,
                `${indent}${indent}timeout: 300`,
            ],
        }
        : {
            rootKey: "mcp_servers",
            ownedKeys: ["command", "args"],
            freshEntry: (indent: string, c: string, a: string[]): string[] => [
                `${indent}superpowers:`,
                `${indent}${indent}command: ${JSON.stringify(c)}`,
                `${indent}${indent}args: ${JSON.stringify(a)}`,
            ],
        };
    if (!/^[A-Za-z0-9_-]+$/.test(spec.rootKey)) throw new Error("Invalid YAML root key");
    // Built once from internal constants (never user input): anchored patterns
    // only, preserving the linear-time ReDoS discipline documented below.
    // YAML permits the root key to be quoted (`"mcp_servers":` / `'mcp_servers':`),
    // which is what several editors emit. Without the optional quotes these forms
    // are invisible to the updater: the add path appended a second, unquoted
    // `mcp_servers:` block (a duplicate-key mapping that most parsers reject or
    // silently overwrite) and the remove path left the entry in place.
    const rootKeyPattern = new RegExp(`^(\\s*)["']?${spec.rootKey}["']?\\s*:`);
    const rootHeaderPattern = new RegExp(`^(\\s*)["']?${spec.rootKey}["']?\\s*:\\s*(?:#.*)?$`);
    const ownedKeyPattern = new RegExp(`^\\s*["']?(?:${spec.ownedKeys.join("|")})["']?\\s*:`);
    const lines = existingContent ? existingContent.split(/\r?\n/) : [];
    // Line edits are newline-agnostic (lines are split on /\r?\n/), so every
    // reassembly must restore the file's dominant convention (see detectEol).
    // CRLF configs are common on Windows; emitting LF would rewrite every
    // line of the user's file.
    const eol = detectEol(existingContent);
    // Strips up to `max` trailing "\r?\n" terminators (`max` < 0 strips all)
    // with a single linear scan. The previous `text.replace(/(?:\r?\n)+$/, "")`
    // was quadratic on newline-padded input (CodeQL js/polynomial-redos #8):
    // every candidate start position inside a "\n" run re-consumed the
    // remainder before failing the `$` anchor. Consuming one trailing "\n"
    // (plus its "\r" half, if present) per iteration matches the regex exactly,
    // including lone-"\r" pass-through (the regex never strips a bare "\r").
    const stripTerminators = (value: string, max: number): string => {
        let end = value.length;
        let stripped = 0;
        while (end > 0 && value[end - 1] === "\n" && (max < 0 || stripped < max)) {
            end--;
            if (end > 0 && value[end - 1] === "\r") {
                end--;
            }
            stripped++;
        }
        return value.slice(0, end);
    };
    const withEol = (body: string): string => {
        const text = body.split("\n").join(eol);
        // No semantic change: keep the file's trailing newlines verbatim instead
        // of collapsing them, so a no-op remove/update leaves the tail untouched.
        // Only an actually appended/rewritten body gets its tail normalized.
        if (stripTerminators(text.replace(/\r\n/g, "\n"), -1) === stripTerminators(existingContent.replace(/\r\n/g, "\n"), -1)) {
            return existingContent;
        }
        // Re-apply the original trailing-newline count instead of normalizing
        // to exactly one, so trailing blank lines survive an update.
        let trailingNewlines = 0;
        for (let i = existingContent.length - 1; i >= 0 && existingContent[i] === "\n"; i--) {
            trailingNewlines++;
        }
        return trailingNewlines === 0 ? stripTerminators(text, -1) : stripTerminators(text, -1) + eol.repeat(trailingNewlines);
    };
    const mcpDeclarations = lines
        // Match the key with a single unambiguous pattern, then trim the remainder with
        // String#trim: the previous `\s*(.*?)\s*$` tail backtracks polynomially on input
        // padded with long whitespace runs (CodeQL js/polynomial-redos).
        .map((line, index) => {
            const match = line.match(rootKeyPattern);
            if (!match) return null;
            return { index, indent: match[1], tail: line.slice(match[0].length).trim() };
        })
        .filter((entry) => entry !== null);

    // Only root-level (column-0) mcp_servers mappings are the ones this updater
    // manages. A nested mcp_servers under another key must not count as a duplicate
    // (it belongs to a different parent) nor be mistaken for the root mapping.
    const rootDecls = mcpDeclarations.filter((entry) => entry.indent === "");

    if (rootDecls.length > 1) {
        throw new Error(`Cannot safely update YAML with duplicate ${spec.rootKey} keys`);
    }
    // The value a root declaration carries, with any trailing inline comment
    // removed. `--remove` writes `rootKey: {}` and re-attaches the user's comment,
    // so the value must be judged without it — otherwise the state the tool itself
    // produces is rejected on the next install. The comment is computed on the
    // tail directly: prepending a space first makes a comment-only tail
    // (`#foo`) report one character too long, slicing off the tail's last
    // character (off-by-one, L3). A tail starting with `#` is entirely a comment.
    const rootValue = (tail: string): string => {
        if (tail.startsWith("#")) return "";
        const comment = extractInlineComment(tail);
        return (comment ? tail.slice(0, tail.length - comment.length) : tail).trim();
    };

    if (rootDecls.length === 1) {
        const declaration = rootDecls[0];
        const value = rootValue(declaration.tail);
        const isEmptyFlowMap = value === "{}" || value === "{ }";
        if (declaration.tail !== "" && !declaration.tail.startsWith("#") && !isEmptyFlowMap) {
            throw new Error(`Cannot safely update YAML unless ${spec.rootKey} is a root-level block mapping`);
        }
    } else if (mcpDeclarations.length > 0) {
        // A nested declaration belongs to another parent. Removal must leave it
        // untouched (rather than treating it as the managed root or failing).
        if (remove) return existingContent;
        throw new Error(`Cannot safely update YAML unless ${spec.rootKey} is a root-level block mapping`);
    }

    let indent = "  ";
    if (rootDecls.length === 1) {
        // 以第一個子層級（非空、非註解）行的縮排為準，而不是只看緊接的下一行，
        // 也不要求該行是 [a-zA-Z0-9_-]+ 形式的 key。舊行為在首個子項 key 含
        // 點號或引號（例如 "my.key:"）時會退回預設兩空格，導致插入第二個
        // superpowers: 造成重複 key。
        for (let i = rootDecls[0].index + 1; i < lines.length; i++) {
            if (lines[i].trim() === "" || lines[i].trimStart().startsWith("#")) continue;
            if (/^[^\s]/.test(lines[i])) break;
            const child = lines[i].match(/^(\s+)\S/);
            if (child) indent = child[1];
            break;
        }
    }

    if (remove) {
        const newLines: string[] = [];
        let inMcpServers = false;
        let mcpIndent = 0;
        let inSuperpowers = false;
        let superpowersIndent = 0;
        let removedEntry = false;
        // A managed entry skipped because its indent does not match the
        // detected block indent is left in place; removing a sibling while
        // silently keeping it would report a success the file contradicts (M3).
        let skippedDueToIndent = false;
        let headerIndex = -1;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const mcpMatch = line.match(rootHeaderPattern);
            if (mcpMatch) {
                if (mcpMatch[1].length === 0) {
                    // Only the root-level header owns the managed mapping and the
                    // empty-map rewrite.
                    mcpIndent = 0;
                    inMcpServers = true;
                    headerIndex = newLines.length;
                    newLines.push(line);
                    continue;
                }
                // A nested same-named key is not a new root. Outside the managed
                // mapping it belongs to another parent and is left untouched;
                // inside it, it is just an ordinary child entry (e.g. a server
                // literally named like the root key) and must not end the scan, or
                // managed entries after it would survive the removal.
                if (!inMcpServers) {
                    newLines.push(line);
                    continue;
                }
            }

            if (inMcpServers) {
                const curIndent = line.match(/^(\s*)/)?.[1].length || 0;
                if (line.trimStart().startsWith("#")) {
                    newLines.push(line);
                    continue;
                }
                if (line.trim() !== "" && curIndent <= mcpIndent) {
                    inMcpServers = false;
                    inSuperpowers = false;
                } else {
                    const managedIndent = managedEntryIndent(line);
                    // Only entries at the SAME indent as the detected managed-block
                    // indent may be removed: deeper-indented nested keys that merely
                    // share the name, and tab-indented lines (a different indent
                    // string), must be left alone. Every same-indent match is still
                    // removed, not just the first.
                    if (managedIndent !== null && managedIndent === indent) {
                        inSuperpowers = true;
                        superpowersIndent = managedIndent.length;
                        removedEntry = true;
                        continue;
                    }
                    if (managedIndent !== null) {
                        skippedDueToIndent = true;
                    }
                    if (inSuperpowers) {
                        if (line.trim() === "") {
                            // Blank lines inside the removed block are user
                            // content; preserve them instead of dropping (M1).
                            // Comment lines are already preserved by the
                            // comment check above.
                            newLines.push(line);
                            continue;
                        }
                        if (curIndent > superpowersIndent) {
                            continue;
                        } else {
                            inSuperpowers = false;
                        }
                    }
                }
            }
            newLines.push(line);
        }
        // Removing the last managed entry leaves `rootKey:` with no children,
        // which parses as a null value. Some clients distinguish a null map from
        // an absent key and reject the config, so emit an explicit empty map.
        if (removedEntry && headerIndex >= 0 && headerIndex < newLines.length) {
            const header = newLines[headerIndex];
            const headerMatch = header.match(rootHeaderPattern);
            if (headerMatch) {
                const headerIndent = headerMatch[1].length;
                let survivingChild = false;
                for (let i = headerIndex + 1; i < newLines.length; i++) {
                    const candidate = newLines[i];
                    if (candidate.trim() === "" || candidate.trimStart().startsWith("#")) continue;
                    const candidateIndent = candidate.match(/^(\s*)/)?.[1].length ?? 0;
                    if (candidateIndent <= headerIndent) break;
                    survivingChild = true;
                    break;
                }
                if (!survivingChild) {
                    newLines[headerIndex] =
                        header.replace(rootHeaderPattern, `${headerMatch[1]}${spec.rootKey}: {}`) +
                        extractInlineComment(header);
                }
            }
        }
        if (removedEntry && skippedDueToIndent) {
            process.stderr.write(
                `[superpowers-mcp] Warning: removed ${spec.rootKey}.superpowers but left at least one same-named entry with an unexpected indentation in place; inspect the file for duplicates.\n`
            );
        }
        return withEol(newLines.join("\n"));
    }

    const superpowersBlock = spec.freshEntry(indent, cmd, args);

    if (!existingContent || existingContent.trim() === "") {
        // A fresh document ends with exactly one newline: withEol() strips all
        // trailing terminators when the input had none, which would leave a
        // file missing its final newline.
        return withEol(`${spec.rootKey}:\n${superpowersBlock.join("\n")}`) + eol;
    }

    const mcpServersIndex = rootDecls.length === 1 ? rootDecls[0].index : -1;
    if (mcpServersIndex === -1) {
        return withEol(
            `${existingContent.trimEnd()}\n\n${spec.rootKey}:\n${superpowersBlock.join("\n")}`
        );
    }

    const rootValueText = rootDecls.length === 1 ? rootValue(rootDecls[0].tail) : "";
    if (rootValueText === "{}" || rootValueText === "{ }") {
        // Strip only the flow value, keeping any inline comment: an indented child
        // appended after a flow value would not parse as YAML.
        const header = lines[mcpServersIndex];
        const keyEnd = header.match(rootKeyPattern)?.[0].length ?? 0;
        const afterKey = header.slice(keyEnd);
        lines[mcpServersIndex] = (header.slice(0, keyEnd) +
            afterKey.slice(afterKey.indexOf(rootValueText) + rootValueText.length)).trimEnd();
    }

    const superpowersIndexes: number[] = [];
    if (mcpServersIndex !== -1) {
        // A managed entry at a DIFFERENT indent (tab-indented, or a
        // mixed-indentation file) is one this updater cannot safely own: the
        // add path would append a second `superpowers:` beside it (a duplicate
        // key that YAML resolves last-wins, silently dropping one entry) and
        // the update path would silently ignore it. Refuse instead of
        // duplicating. The --remove path deliberately leaves such entries
        // alone, so this gate only applies to add/update.
        for (let i = mcpServersIndex + 1; i < lines.length; i++) {
            const probe = lines[i];
            if (/^[^\s#]/.test(probe)) {
                break;
            }
            if (managedEntryIndent(probe) !== null) {
                const probeIndent = probe.match(/^(\s*)/)?.[1] || "";
                if (probeIndent !== indent) {
                    throw new Error(`Cannot safely update YAML with ${spec.rootKey}.superpowers at an unexpected indentation`);
                }
            }
        }
    }
    for (let i = mcpServersIndex + 1; i < lines.length; i++) {
        const line = lines[i];
        if (/^[^\s#]/.test(line)) {
            break;
        }
        const leadingWhitespace = line.match(/^(\s*)/)?.[1] || "";
        if (leadingWhitespace === indent && managedEntryIndent(line) !== null) {
            superpowersIndexes.push(i);
        }
    }

    // A previous bug could write duplicate managed entries; repair them by keeping
    // the first (updated below) and removing the extras.
    for (let k = superpowersIndexes.length - 1; k >= 1; k--) {
        const dupIndex = superpowersIndexes[k];
        const dupIndentMatch = lines[dupIndex].match(/^(\s*)/)?.[1].length;
        // A column-0 entry has indent length 0, which is falsy: `|| 2` would
        // misread it as 2 and miscompute the duplicate's child range (L9).
        const dupIndent = dupIndentMatch === undefined ? 2 : dupIndentMatch;
        let dupEnd = dupIndex + 1;
        while (dupEnd < lines.length) {
            const line = lines[dupEnd];
            const curIndent = line.match(/^(\s*)/)?.[1].length || 0;
            if (curIndent > dupIndent || line.trim() === "") {
                dupEnd++;
            } else {
                break;
            }
        }
        lines.splice(dupIndex, dupEnd - dupIndex);
    }

    const superpowersIndex = superpowersIndexes.length > 0 ? superpowersIndexes[0] : -1;
    if (superpowersIndex !== -1) {
        const spIndentMatch = lines[superpowersIndex].match(/^(\s*)/)?.[1].length;
        // See the dupIndent note above: column 0 is 0, not the default (L9).
        const spIndent = spIndentMatch === undefined ? 2 : spIndentMatch;
        let endIndex = superpowersIndex + 1;
        while (endIndex < lines.length) {
            const line = lines[endIndex];
            const curIndent = line.match(/^(\s*)/)?.[1].length || 0;
            if (curIndent > spIndent || line.trim() === "") {
                endIndex++;
            } else {
                break;
            }
        }
        // Keep the user's inline comment on the server declaration.
        const keptChildren: string[] = [];
        let skipIndent = -1;
        // Stack of kept (non-owned) bare-mapping-key indents enclosing the
        // current line. It tells an over/under-indented direct child (M2:
        // still owned — its parent chain up to `superpowers:` holds no kept
        // key) apart from a key nested under a user mapping like `env:`
        // (must be preserved verbatim even when its name matches an owned key).
        const keptKeyStack: number[] = [];
        for (let i = superpowersIndex + 1; i < endIndex; i++) {
            const line = lines[i];
            // Blank lines carry no key and are preserved verbatim (the remove
            // path preserves them too); only owned keys are dropped.
            if (line.trim() === "") {
                keptChildren.push(line);
                continue;
            }
            const childIndent = line.match(/^(\s*)/)?.[1].length ?? 0;
            // An indentless block sequence (PyYAML style) keeps its `- item`
            // lines at the SAME indent as the owning `args:` key; without this
            // they would be orphaned after the rewritten `args: [...]` line.
            const isIndentlessSeqItem =
                childIndent === skipIndent && /^\s*-(\s|$)/.test(line);
            if (skipIndent !== -1 && (childIndent > skipIndent || isIndentlessSeqItem)) {
                // 被移除欄位的巢狀子行（例如 command 底下的映射）一併移除
                continue;
            }
            skipIndent = -1;
            // Pop mappings the current line is no longer nested under.
            while (keptKeyStack.length > 0 && childIndent <= keptKeyStack[keptKeyStack.length - 1]) {
                keptKeyStack.pop();
            }
            // An owned-pattern key is owned unless it is nested under a kept
            // user mapping. No exact-indent gate: with mixed indentation an
            // equality check misses the stale owned entry, and the update then
            // replays fresh keys beside it — duplicate keys that YAML resolves
            // last-wins (M2).
            if (ownedKeyPattern.test(line) && keptKeyStack.length === 0) {
                skipIndent = childIndent;
                continue;
            }
            // A kept bare `key:` (no inline value) opens a nested mapping:
            // deeper lines belong to it, not to `superpowers:`. Comment-only
            // lines never open a mapping (`# note:` is not a key).
            if (!line.trimStart().startsWith("#") && isBareYamlMappingKey(line)) {
                keptKeyStack.push(childIndent);
            }
            keptChildren.push(line);
        }

        // 保留使用者在此條目下自行加入的欄位（env、type、disabled、cwd…），
        // 只重寫由我們負責管理的 command / args。舊行為整塊置換，重跑 setup
        // 會讓使用者的 env 等設定無聲消失。
        superpowersBlock[0] += extractInlineComment(lines[superpowersIndex]);
        // 更新時只重放 header 與受管 key；create 專用的預設值（例如 goose 的
        // enabled/timeout）不重放，以免與 keptChildren 裡的使用者設定重複成
        // duplicate key。mcp profile 的 fresh 行全為受管 key，行為與舊版一致。
        const updateBody = superpowersBlock.filter((line, idx) => {
            if (idx === 0) return true;
            const keyMatch = line.match(/^\s*["']?([A-Za-z0-9_-]+)["']?\s*:/);
            return !keyMatch || spec.ownedKeys.includes(keyMatch[1]);
        });
        lines.splice(superpowersIndex, endIndex - superpowersIndex, ...updateBody, ...keptChildren);
        return withEol(lines.join("\n"));
    } else {
        lines.splice(mcpServersIndex + 1, 0, ...superpowersBlock);
        return withEol(lines.join("\n"));
    }
}

/**
 * Splits a TOML line into [code, comment]. The comment starts at the first `#`
 * outside single/double-quoted strings; leading whitespace before it belongs to
 * the comment so reattaching it preserves the original spacing.
 *
 * Single linear scan — no backtracking patterns (same ReDoS discipline as the
 * YAML comment scanner above).
 */
function splitTomlComment(line: string): [string, string] {
    // Triple-quoted strings are scanned, not keyword-matched: the old
    // `line.includes('"""')` threw even when `"""` sat inside a comment
    // (`# note """`) or a complete single-line value (`key = """v"""`),
    // refusing valid configs. Only an UNCLOSED triple quote truly spans lines
    // and defeats line-wise reasoning. `'''` gets the same treatment: without
    // it a `#` inside a literal multiline string would misparse as a comment.
    let i = 0;
    while (i < line.length) {
        const ch = line[i];
        if (ch === '"' || ch === "'") {
            if (line.startsWith(ch.repeat(3), i)) {
                const close = line.indexOf(ch.repeat(3), i + 3);
                if (close === -1) {
                    throw new Error("Cannot safely update TOML with multiline strings");
                }
                i = close + 3;
                continue;
            }
            const quote = ch;
            i++;
            while (i < line.length && line[i] !== quote) {
                // TOML basic strings (double-quoted) support backslash escapes
                // (\" , \\ ...): skip the escaped char so an escaped quote
                // does not close the string early and a # inside stays code.
                // Literal strings (single-quoted) have no escapes.
                if (quote === '"' && line[i] === "\\") {
                    i++;
                }
                i++;
            }
            // Unterminated single-line string is invalid TOML: treat the rest
            // of the line as string (as before) rather than guessing a comment.
            i++;
            continue;
        }
        if (ch === "#") {
            let start = i;
            while (start > 0 && WHITESPACE_CHAR.test(line[start - 1])) start--;
            return [line.slice(0, start), line.slice(start)];
        }
        i++;
    }
    return [line, ""];
}

/** Exact managed table header, tolerating surrounding whitespace and a trailing comment. */
const TOML_SUPERPOWERS_HEADER = /^\s*\[\s*mcp_servers\s*\.\s*superpowers\s*\]\s*(?:#.*)?$/;

/** TOML whitespace (space/tab/CR/LF/FF/VT) — explicit set keeps scans linear. */
function isTomlWhitespace(ch: string): boolean {
    return ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f" || ch === "\v";
}

/**
 * Any TOML table header line — single linear scan, no backtracking.
 *
 * Replaces /^\s*\[.*\]\s*(?:#.*)?$/ which backtracks polynomially on
 * attacker-controlled config lines with many `]` runs (CWE-1333,
 * CodeQL js/polynomial-redos).
 */
function isTomlTableHeader(line: string): boolean {
    // The closing bracket is located on the comment-stripped code: a `]` inside
    // a trailing comment (e.g. `[other] # see ]`) must not be mistaken for the
    // header's own bracket (L10). An unclosed triple-quoted string makes
    // splitTomlComment throw, which fails closed here (not reason-able line-wise).
    const [codeText] = splitTomlComment(line);
    let start = 0;
    while (start < codeText.length && isTomlWhitespace(codeText[start])) start++;
    if (start >= codeText.length || codeText[start] !== "[") return false;
    const close = codeText.lastIndexOf("]");
    if (close <= start) return false;
    let j = close + 1;
    while (j < codeText.length && isTomlWhitespace(codeText[j])) j++;
    if (j >= codeText.length) return true;
    if (codeText[j] === "#") return true;
    // Fail closed: a header with trailing garbage (`[other] garbage`) is still a
    // header, so blockEnd stops before it and remove does not swallow it. Only an
    // unambiguous content line — a `key = value` assignment tail — is not one.
    const tail = codeText.slice(j);
    const hashIndex = tail.indexOf("#");
    const code = (hashIndex === -1 ? tail : tail.slice(0, hashIndex)).trim();
    if (code.includes("=")) return false;
    return true;
}

/** A `[mcp_servers.superpowers.…]` sub-table header, which belongs to our section. */
const TOML_SUPERPOWERS_SUBTABLE = /^\s*\[\s*mcp_servers\s*\.\s*superpowers\s*\./;

/**
 * `[[mcp_servers.superpowers]]` — an array-of-tables form that declares the same
 * name as our managed table and so can neither be updated in place nor left in
 * place by a removal that reported success.
 */
const TOML_SUPERPOWERS_ARRAY_HEADER = /^\s*\[\[\s*mcp_servers\s*\.\s*superpowers\s*\]\]/;
const TOML_SUPERPOWERS_ARRAY_SUBTABLE = /^\s*\[\[\s*mcp_servers\s*\.\s*superpowers\s*\./;

/**
 * Quoted table-name variants we cannot reason about safely — fail closed on sight.
 *
 * Linear scan (no backtracking): the previous
 * /^\s*\[.*["']mcp_servers["'].*["']superpowers["'].*\]\s*(?:#.*)?$/
 * stacked three `.*` repetitions and ran polynomially on lines starting with
 * `["mcp_servers"` (CWE-1333, CodeQL js/polynomial-redos). Any header that
 * mentions both table names and contains a quote is rejected; the bare
 * `[mcp_servers.superpowers]` form has no quotes and is unaffected.
 */
function isQuotedManagedTableHeader(line: string): boolean {
    let start = 0;
    while (start < line.length && isTomlWhitespace(line[start])) start++;
    if (start >= line.length || line[start] !== "[") return false;
    const close = line.lastIndexOf("]");
    if (close <= start) return false;
    let j = close + 1;
    while (j < line.length && isTomlWhitespace(line[j])) j++;
    if (j < line.length && line[j] !== "#") return false;
    const inner = line.slice(start + 1, close);
    if (!inner.includes("mcp_servers") || !inner.includes("superpowers")) return false;
    return inner.includes('"') || inner.includes("'");
}

/**
 * Parses a `command = <value>` / `args = <value>` assignment from comment-stripped
 * TOML code. Linear scan without backtracking (replaces
 * /^\s*(command|args)\s*=\s*([\s\S]*?)\s*$/).
 */
function parseTomlManagedAssignment(code: string): { key: "command" | "args"; value: string } | null {
    let i = 0;
    while (i < code.length && isTomlWhitespace(code[i])) i++;
    // TOML allows quoted keys: `"command" = …` is the same key as `command = …`.
    const quote = code[i] === '"' || code[i] === "'" ? code[i] : "";
    i += quote.length;
    let key: "command" | "args" | null = null;
    if (code.startsWith("command", i)) {
        key = "command";
        i += 7;
    } else if (code.startsWith("args", i)) {
        key = "args";
        i += 4;
    } else {
        return null;
    }
    if (quote !== "") {
        if (code[i] !== quote) return null;
        i++;
    }
    while (i < code.length && isTomlWhitespace(code[i])) i++;
    if (i >= code.length || code[i] !== "=") return null;
    i++;
    while (i < code.length && isTomlWhitespace(code[i])) i++;
    let end = code.length;
    while (end > i && isTomlWhitespace(code[end - 1])) end--;
    return { key, value: code.slice(i, end) };
}

/**
 * True when a line is an inline `mcp_servers[...] = ...` assignment (bare or
 * quoted keys, dotted or not). Single linear scan — replaces the
 * nested-quantifier pattern
 * /^\s*["']?mcp_servers["']?(?:\s*\.\s*["']?[A-Za-z0-9_-]+["']?)*\s*=/
 * whose stacked repetitions backtracked polynomially (CWE-1333), reusing the
 * same character-walking discipline as parseTomlManagedAssignment.
 */
function isTomlInlineMcpServersAssignment(line: string): boolean {
    let i = 0;
    while (i < line.length && isTomlWhitespace(line[i])) i++;
    const readSegment = (): string | null => {
        if (line[i] === '"' || line[i] === "'") {
            const quote = line[i];
            const close = line.indexOf(quote, i + 1);
            if (close === -1) return null;
            const segment = line.slice(i + 1, close);
            i = close + 1;
            return segment;
        }
        let j = i;
        while (j < line.length && /[A-Za-z0-9_-]/.test(line[j])) j++;
        if (j === i) return null;
        const segment = line.slice(i, j);
        i = j;
        return segment;
    };
    if (readSegment() !== "mcp_servers") return false;
    for (;;) {
        let j = i;
        while (j < line.length && isTomlWhitespace(line[j])) j++;
        if (line[j] !== ".") break;
        i = j + 1;
        while (i < line.length && isTomlWhitespace(line[i])) i++;
        const segment = readSegment();
        if (segment === null || segment === "") return false;
    }
    while (i < line.length && isTomlWhitespace(line[i])) i++;
    return line[i] === "=";
}

/**
 * Converts TOML literal strings ('...', no escapes) to double-quoted form so
 * quote style alone never counts as a value change. The previous blind
 * `value.replace(/'/g, '"')` also rewrote apostrophes inside basic strings
 * ("it's" became "it"s"), corrupting the comparison.
 */
function convertTomlLiterals(value: string): string {
    const trimmed = value.trim();
    // Triple-quoted values are compared opaquely: re-quoting them is not safe.
    if (trimmed.startsWith("'''") || trimmed.startsWith('"""')) return value;
    let out = "";
    let i = 0;
    while (i < value.length) {
        const ch = value[i];
        if (ch === '"') {
            // Basic string: copy verbatim (escapes honored) to its closing quote.
            let j = i + 1;
            let escaped = false;
            while (j < value.length) {
                if (escaped) escaped = false;
                else if (value[j] === "\\") escaped = true;
                else if (value[j] === '"') break;
                j++;
            }
            const end = Math.min(j + 1, value.length);
            out += value.slice(i, end);
            i = end;
        } else if (ch === "'") {
            const close = value.indexOf("'", i + 1);
            if (close === -1) {
                out += ch;
                i++;
                continue;
            }
            out += JSON.stringify(value.slice(i + 1, close));
            i = close + 1;
        } else {
            out += ch;
            i++;
        }
    }
    return out;
}

/**
 * An entry for our server written directly under `[mcp_servers]`: either inline
 * (`superpowers = {…}`, no capture) or dotted (`superpowers.command = …`,
 * captures "."). Comment already split off.
 */
const TOML_SUPERPOWERS_CHILD_KEY = /^\s*(?:superpowers|"superpowers"|'superpowers')\s*(?:=|(\.))/;

/**
 * True when a managed TOML value is still open at end-of-line (unclosed `[`/`{`
 * or quote), i.e. it continues on the next line. The updater rewrites only the
 * physical line carrying `command =` / `args =`, so it must refuse such a value
 * rather than leave the continuation lines behind as invalid TOML.
 * Linear scan, no backtracking (same discipline as the scanners above).
 */
function tomlValueContinuesOnNextLine(value: string): boolean {
    // Triple-quoted strings are scanned, not keyword-matched: the old
    // `value.includes('"""')` threw even for a complete single-line value
    // (`args = """v"""`), and `'''` sequences unbalanced the quote tracker
    // and faked a continuation. Only an UNCLOSED quote truly continues.
    let depth = 0;
    let i = 0;
    while (i < value.length) {
        const ch = value[i];
        if (ch === '"' || ch === "'") {
            if (value.startsWith(ch.repeat(3), i)) {
                const close = value.indexOf(ch.repeat(3), i + 3);
                if (close === -1) return true;
                i = close + 3;
                continue;
            }
            const quote = ch;
            i++;
            while (i < value.length && value[i] !== quote) {
                if (quote === '"' && value[i] === "\\") i++;
                i++;
            }
            if (i >= value.length) return true;
            i++;
            continue;
        }
        if (ch === "[" || ch === "{") depth++;
        else if (ch === "]" || ch === "}") depth--;
        i++;
    }
    return depth > 0;
}

/**
 * Parses Codex `config.toml` to locate/inject `[mcp_servers.superpowers]` safely without
 * external dependencies (runtime dependencies must stay empty per SECURITY.md).
 *
 * Surgical text updater: every other table, key, comment, and blank line is preserved
 * verbatim, including `[mcp_servers.superpowers.*]` sub-tables and user-added keys
 * (`enabled`, `env`, `cwd`, timeouts…). Only `command` / `args` under the managed
 * table are rewritten; their trailing comments are reattached.
 */
export function updateTomlConfig(existingContent: string, cmd: string, args: string[], remove = false): string {
    const lines = existingContent ? existingContent.split(/\r?\n/) : [];
    // Line edits are newline-agnostic (split on /\r?\n/), so every reassembly
    // must restore the file's dominant convention (see detectEol, mirrors the
    // YAML updater: CRLF configs are common on Windows and emitting LF would
    // rewrite every line).
    const eol = detectEol(existingContent);
    const stripTerminators = (value: string, max: number): string => {
        let end = value.length;
        let stripped = 0;
        while (end > 0 && value[end - 1] === "\n" && (max < 0 || stripped < max)) {
            end--;
            if (end > 0 && value[end - 1] === "\r") {
                end--;
            }
            stripped++;
        }
        return value.slice(0, end);
    };
    const withEol = (body: string): string => {
        const text = body.split("\n").join(eol);
        // No semantic change: keep the file's trailing newlines verbatim instead
        // of collapsing them, so a no-op remove/update leaves the tail untouched.
        if (stripTerminators(text.replace(/\r\n/g, "\n"), -1) === stripTerminators(existingContent.replace(/\r\n/g, "\n"), -1)) {
            return existingContent;
        }
        // Re-apply the original trailing-newline count instead of normalizing
        // to exactly one, so trailing blank lines survive an update.
        let trailingNewlines = 0;
        for (let i = existingContent.length - 1; i >= 0 && existingContent[i] === "\n"; i--) {
            trailingNewlines++;
        }
        return trailingNewlines === 0 ? stripTerminators(text, -1) : stripTerminators(text, -1) + eol.repeat(trailingNewlines);
    };

    // Inline-table form (mcp_servers = {...} or mcp_servers.superpowers = {...},
    // including quoted-key spellings like `"mcp_servers" = {...}`) cannot be
    // merged surgically: appending a [mcp_servers.superpowers] table would
    // create a duplicate definition (invalid TOML). Fail closed. The check is a
    // linear scan (no nested-quantifier regex, CWE-1333).
    for (const line of lines) {
        if (isTomlInlineMcpServersAssignment(line)) {
            throw new Error("Cannot safely update TOML with inline mcp_servers assignment (expected [mcp_servers.superpowers] table)");
        }
    }

    const headerIndexes: number[] = [];
    const arrayHeaderIndexes: number[] = [];
    for (let i = 0; i < lines.length; i++) {
        if (isQuotedManagedTableHeader(lines[i])) {
            throw new Error("Cannot safely update TOML with quoted mcp_servers.superpowers table names");
        }
        if (TOML_SUPERPOWERS_ARRAY_HEADER.test(lines[i])) arrayHeaderIndexes.push(i);
        if (TOML_SUPERPOWERS_HEADER.test(lines[i])) headerIndexes.push(i);
    }
    if (headerIndexes.length > 1) {
        throw new Error("Cannot safely update TOML with duplicate mcp_servers.superpowers tables");
    }

    // Our managed section runs to the next foreign table header (or EOF);
    // `[mcp_servers.superpowers.*]` sub-tables belong to us and are preserved on
    // update, removed together with the parent on remove.
    const blockEnd = (start: number): number => {
        let end = start + 1;
        while (end < lines.length) {
            if (isTomlTableHeader(lines[end]) && !TOML_SUPERPOWERS_SUBTABLE.test(lines[end]) && !TOML_SUPERPOWERS_ARRAY_SUBTABLE.test(lines[end])) break;
            end++;
        }
        return end;
    };

    // `superpowers = {…}` / `superpowers.<key> = …` lines directly under [mcp_servers].
    const parentHeader = lines.findIndex((line) => /^\s*\[\s*mcp_servers\s*\]\s*(?:#.*)?$/.test(line));
    const childKeyIndexes: number[] = [];
    let hasInlineEntry = false;
    if (parentHeader !== -1) {
        for (let i = parentHeader + 1; i < lines.length && !isTomlTableHeader(lines[i]); i++) {
            const match = TOML_SUPERPOWERS_CHILD_KEY.exec(splitTomlComment(lines[i])[0]);
            if (!match) continue;
            childKeyIndexes.push(i);
            if (match[1] === undefined) hasInlineEntry = true;
        }
    }

    if (remove) {
        const dropped = new Set<number>();
        for (const i of childKeyIndexes) {
            const [code] = splitTomlComment(lines[i]);
            if (tomlValueContinuesOnNextLine(code.slice(code.indexOf("=") + 1))) {
                throw new Error(
                    "Cannot safely update TOML: a superpowers entry under [mcp_servers] spans multiple lines. Put it on a single line and re-run."
                );
            }
            dropped.add(i);
        }
        for (let start = 0; start < lines.length; start++) {
            // Sub-tables may sit apart from their parent. One left behind would
            // still declare the server, but without a command.
            const isOwned =
                TOML_SUPERPOWERS_HEADER.test(lines[start]) ||
                TOML_SUPERPOWERS_ARRAY_HEADER.test(lines[start]) ||
                TOML_SUPERPOWERS_SUBTABLE.test(lines[start]) ||
                TOML_SUPERPOWERS_ARRAY_SUBTABLE.test(lines[start]);
            if (!isOwned || dropped.has(start)) continue;
            let end = blockEnd(start);
            // Comments after the last key describe whatever follows our block
            // (usually the next table), so they are the user's: keep them.
            let lastKey = end - 1;
            while (lastKey > start && /^\s*(?:#|$)/.test(lines[lastKey])) lastKey--;
            for (let i = lastKey + 1; i < end; i++) {
                if (lines[i].trim() !== "") end = i;
            }
            for (let i = start; i < end; i++) dropped.add(i);
        }
        if (dropped.size === 0) return existingContent;
        return withEol(lines.filter((_, i) => !dropped.has(i)).join("\n"));
    }

    if (arrayHeaderIndexes.length > 0) {
        throw new Error(
            "Cannot safely update TOML: [[mcp_servers.superpowers]] is an array-of-tables, which cannot coexist with a [mcp_servers.superpowers] table. Remove it first."
        );
    }

    if (hasInlineEntry) {
        // Appending a [mcp_servers.superpowers] table beside it would declare the
        // name twice, which makes the whole file invalid TOML.
        throw new Error(
            "Cannot safely update TOML: superpowers is an inline entry under [mcp_servers]. Remove it first (setup --remove) or convert it to a [mcp_servers.superpowers] table."
        );
    }

    const expectedCommand = `command = ${JSON.stringify(cmd)}`;
    const expectedArgs = `args = ${JSON.stringify(args)}`;
    // Quote-style and insignificant-whitespace agnostic comparison so re-runs
    // over an equivalent file return it untouched (idempotent `up-to-date`
    // instead of noisy `updated`). Only whitespace OUTSIDE string literals is
    // ignored: collapsing it all would also erase whitespace inside strings,
    // making `"a b"` compare equal to `"ab"` and wrongly reporting
    // up-to-date for a genuinely different value (L1).
    const normTomlValue = (value: string): string => {
        const unified = convertTomlLiterals(value);
        let out = "";
        let inString = false;
        let isEscaped = false;
        for (let i = 0; i < unified.length; i++) {
            const ch = unified[i];
            if (inString) {
                out += ch;
                if (isEscaped) isEscaped = false;
                else if (ch === "\\") isEscaped = true;
                else if (ch === '"') inString = false;
            } else if (ch === '"') {
                inString = true;
                out += ch;
            } else if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f" || ch === "\v") {
                continue;
            } else {
                out += ch;
            }
        }
        return out;
    };

    // Dotted-key form (`[mcp_servers]` with `superpowers.command` / `superpowers.args`):
    // appending a [mcp_servers.superpowers] table would duplicate the definition
    // (invalid TOML), so update the dotted keys in place instead.
    if (headerIndexes.length === 0) {
        const dottedHeader = parentHeader;
        if (dottedHeader !== -1) {
            const dottedEnd = blockEnd(dottedHeader);
            const dottedIndexes: Record<string, number> = {};
            // A repeated dotted key must skip the up-to-date fast path below so
            // the rewrite path collapses the duplicates.
            let dottedHasDuplicate = false;
            const dottedComments: Record<string, string> = {};
            const dottedValues: Record<string, string> = {};
            for (let i = dottedHeader + 1; i < dottedEnd; i++) {
                const [code, comment] = splitTomlComment(lines[i]);
                const keyMatch = /^\s*["']?superpowers["']?\s*\.\s*["']?(command|args)["']?\s*=/.exec(code);
                if (!keyMatch) continue;
                const value = code.slice(keyMatch[0].length).trim();
                if (tomlValueContinuesOnNextLine(value)) {
                    throw new Error(
                        `Cannot safely update TOML: superpowers.${keyMatch[1]} under [mcp_servers] spans multiple lines. Put it on a single line and re-run.`
                    );
                }
                if (keyMatch[1] in dottedIndexes) {
                    dottedHasDuplicate = true;
                } else {
                    dottedIndexes[keyMatch[1]] = i;
                    dottedValues[keyMatch[1]] = normTomlValue(value);
                    dottedComments[keyMatch[1]] = comment;
                }
            }
            // Any dotted key (even only `superpowers.env.X`) already declares the table.
            if (childKeyIndexes.length > 0) {
                if (!dottedHasDuplicate &&
                    dottedValues["command"] === normTomlValue(JSON.stringify(cmd)) &&
                    dottedValues["args"] === normTomlValue(JSON.stringify(args))) {
                    return existingContent;
                }
                const dottedCommand = `superpowers.command = ${JSON.stringify(cmd)}${dottedComments.command ?? ""}`;
                const dottedArgs = `superpowers.args = ${JSON.stringify(args)}${dottedComments.args ?? ""}`;
                const dottedOut = lines.slice(0, dottedHeader + 1);
                let dottedInserted = false;
                for (let i = dottedHeader + 1; i < dottedEnd; i++) {
                    const [code] = splitTomlComment(lines[i]);
                    if (/^\s*["']?superpowers["']?\s*\.\s*["']?(command|args)["']?\s*=/.test(code)) {
                        if (!dottedInserted) {
                            dottedOut.push(dottedCommand, dottedArgs);
                            dottedInserted = true;
                        }
                        continue;
                    }
                    dottedOut.push(lines[i]);
                }
                if (!dottedInserted) dottedOut.push(dottedCommand, dottedArgs);
                dottedOut.push(...lines.slice(dottedEnd));
                return withEol(dottedOut.join("\n"));
            }
            // No dotted superpowers keys: fall through to the table append below.
        }
    }

    if (headerIndexes.length === 0) {
        const block = `[mcp_servers.superpowers]\n${expectedCommand}\n${expectedArgs}\n`;
        if (!existingContent || existingContent.trim() === "") return block;
        return withEol(`${existingContent.trimEnd()}\n\n${block}`);
    }

    const header = headerIndexes[0];
    const end = blockEnd(header);
    // Direct children end at the first sub-table header.
    let childrenEnd = end;
    for (let i = header + 1; i < end; i++) {
        if (isTomlTableHeader(lines[i])) {
            childrenEnd = i;
            break;
        }
    }

    let currentCommand: string | null = null;
    let currentArgs: string | null = null;
    // A repeated managed key must skip the up-to-date fast path below so the
    // rewrite path collapses the duplicates.
    let tableHasDuplicate = false;
    const comments: Record<string, string> = {};
    for (let i = header + 1; i < childrenEnd; i++) {
        const [code, comment] = splitTomlComment(lines[i]);
        const m = parseTomlManagedAssignment(code);
        if (!m) continue;
        if (tomlValueContinuesOnNextLine(m.value)) {
            throw new Error(
                `Cannot safely update TOML: ${m.key} under [mcp_servers.superpowers] spans multiple lines. Put it on a single line and re-run.`
            );
        }
        if (m.key === "command") {
            if (currentCommand === null) currentCommand = normTomlValue(m.value);
            else tableHasDuplicate = true;
        } else {
            if (currentArgs === null) currentArgs = normTomlValue(m.value);
            else tableHasDuplicate = true;
        }
        if (!(m.key in comments)) comments[m.key] = comment;
    }
    if (!tableHasDuplicate && currentCommand === normTomlValue(JSON.stringify(cmd)) && currentArgs === normTomlValue(JSON.stringify(args))) {
        return existingContent;
    }

    const body = [`${expectedCommand}${comments.command ?? ""}`, `${expectedArgs}${comments.args ?? ""}`];
    const out = lines.slice(0, header + 1);
    let inserted = false;
    for (let i = header + 1; i < childrenEnd; i++) {
        const [code] = splitTomlComment(lines[i]);
        if (parseTomlManagedAssignment(code)) {
            if (!inserted) {
                out.push(...body);
                inserted = true;
            }
            continue;
        }
        out.push(lines[i]);
    }
    if (!inserted) out.push(...body);
    out.push(...lines.slice(childrenEnd, end));
    out.push(...lines.slice(end));
    return withEol(out.join("\n"));
}

/**
 * Merges a managed `superpowers` server entry over an existing one, preserving
 * user-authored fields. Shared by the flat-root and nested-path JSON writers
 * so both keep env/disabled/enabled semantics identical.
 */
function mergeServerEntry(
    existing: unknown,
    desired: Record<string, unknown>,
    formatType: JsonFormatType
): Record<string, unknown> {
    // Any established entry that is not an object — including falsy
    // non-objects like null/false/0/"" — is user data or corruption:
    // overwriting it silently would destroy configuration, so fail closed
    // instead. Only `undefined` (absent entry) is created fresh (L15).
    if (!isPlainObject(existing)) {
        if (existing === undefined) return desired;
        throw new Error('Existing "superpowers" entry must be an object');
    }
    const merged: Record<string, unknown> = { ...existing, ...desired };

    // enabled 只是預設值：使用者已明示啟用狀態時不得覆寫，
    // 否則會出現 `disabled: true` 與 `enabled: true` 並存的矛盾設定。
    if (existing["enabled"] !== undefined || existing["disabled"] !== undefined) {
        if (existing["enabled"] !== undefined) {
            merged["enabled"] = existing["enabled"];
            // Prefer enabled: an entry carrying both flags is contradictory,
            // so the surviving disabled flag is dropped (L14).
            delete merged["disabled"];
        } else {
            delete merged["enabled"];
        }
    }

    // json-mcp 形式把參數收進 command 陣列，殘留的 args 會與之矛盾。
    if (formatType === "json-mcp" && Array.isArray(merged["command"])) {
        delete merged["args"];
    }
    return merged;
}

/**
 * Updates a JSON MCP configuration file with JSONC tolerance and strict plain object verification.
 */
export function updateJsonConfig(
    existingContent: string,
    formatType: JsonFormatType,
    cmd: string,
    args: string[],
    remove = false,
    customConfig?: Record<string, unknown>,
    serverPath?: string[]
): string {
    let json: Record<string, unknown> = {};
    let hadJsoncSyntax = false;
    // U+FEFF is not JSON whitespace, so JSON.parse rejects a BOM-prefixed file and
    // Windows editors write them routinely. U+FEFF *is* trimmed by String#trim, so
    // the runSetup up-to-date comparison below is unaffected by dropping it.
    if (existingContent.charCodeAt(0) === 0xfeff) {
        existingContent = existingContent.slice(1);
    }
    let parsedSnapshot: string | null = null;
    if (existingContent && existingContent.trim() !== "") {
        try {
            // First attempt standard native JSON.parse to preserve string literals containing '//'
            const parsed = JSON.parse(existingContent);
            if (!isPlainObject(parsed)) throw new Error("Existing JSON root must be an object");
            json = parsed;
        } catch (_nativeErr: unknown) {
            // If standard parse fails, fallback to JSONC comment and trailing comma stripping
            try {
                const sanitized = stripJsonComments(existingContent, true);
                const parsed = JSON.parse(sanitized);
                if (!isPlainObject(parsed)) throw new Error("Existing JSON root must be an object");
                json = parsed;
                // Native parse failed but the sanitized parse succeeded: the file used
                // JSONC-only syntax (comments / trailing commas) that the rewrite drops.
                hadJsoncSyntax = sanitized !== existingContent;
            } catch (e: unknown) {
                const err = e instanceof Error ? e.message : String(e);
                // Prefer the sanitized position for the actionable error but keep the raw
                // JSON.parse message so the user can locate the problem in their real file.
                const native = _nativeErr instanceof Error ? _nativeErr.message : String(_nativeErr);
                throw new Error(`Failed to parse existing JSON: ${err} (raw JSON error: ${native})`);
            }
        }
        parsedSnapshot = JSON.stringify(json);
    }

    const conventionalRootKey =
        formatType === "json-servers" ? "servers" : formatType === "json-mcp" ? "mcp" : "mcpServers";

    // Explicit container path (e.g. OpenClaw ["mcp", "servers"]): discovery,
    // creation, and removal stay inside it and never touch sibling subtrees.
    // JSON5 inputs (comments, trailing commas) ride the same JSONC fallback as
    // above; anything beyond that (single quotes, unquoted keys) fails closed
    // with a parse error instead of risking corruption.
    if (serverPath && serverPath.length > 0) {
        const dotted = serverPath.join(".");
        // Prototype-pollution guard (CWE-915, CodeQL js/prototype-polluting-assignment):
        // serverPath is library input, so a "__proto__"/"constructor"/"prototype"
        // segment would turn `container[segment]` into Object.prototype and let the
        // later `container["superpowers"]` write mutate the global prototype.
        // Fail closed before any computed property access. The literal "__proto__"
        // comparisons are intentional: CodeQL recognizes them as sanitizers.
        for (const segment of serverPath) {
            if (typeof segment !== "string" || segment.length === 0) {
                throw new Error(`Invalid JSON field "${dotted}"`);
            }
            if (segment === "__proto__" || segment === "constructor" || segment === "prototype") {
                throw new Error(`Refusing to use unsafe JSON field "${dotted}"`);
            }
            if (!/^[A-Za-z0-9_-]+$/.test(segment)) {
                throw new Error(`Invalid JSON field "${dotted}"`);
            }
        }
        let container: Record<string, unknown> = json;
        for (const segment of serverPath) {
            // Re-assert the literal guard at the use site so the sanitizer dominates
            // the computed property access for static analysis.
            if (segment === "__proto__" || segment === "constructor" || segment === "prototype") {
                throw new Error(`Refusing to use unsafe JSON field "${dotted}"`);
            }
            const next = container[segment];
            if (next === undefined) {
                if (remove) return existingContent;
                container[segment] = {};
            } else if (!isPlainObject(next)) {
                throw new Error(`Existing JSON field "${dotted}" must be an object`);
            }
            container = container[segment] as Record<string, unknown>;
        }
        if (remove) {
            // Removal stays inside the nested container (mirroring the add
            // path, which writes only there); sibling top-level root keys
            // are never touched.
            if (container["superpowers"] === undefined) return existingContent;
            delete container["superpowers"];
        } else {
            const desired = customConfig ? { ...customConfig } : { command: cmd, args: args };
            container["superpowers"] = mergeServerEntry(container["superpowers"], desired, formatType);
        }
        const updatedNested = stringifyJsonWithEol(json, existingContent);
        if (parsedSnapshot !== null && JSON.stringify(json) === parsedSnapshot) {
            return existingContent;
        }
        if (hadJsoncSyntax && updatedNested !== existingContent) {
            process.stderr.write(
                "[superpowers-mcp] Warning: JSONC comments/trailing commas in the existing config were removed while updating it (the file is rewritten as plain JSON).\n"
            );
        }
        return updatedNested;
    }

    // A file may carry server entries under any equivalent root key
    // (mcpServers/servers/mcp): the add path writes into the conventional key
    // plus every populated container that already carries a `superpowers`
    // entry, mirroring the remove path below. A populated-but-empty foreign
    // container never gains an entry: it may follow a different schema.
    // Writing only the first match (or the conventional key) leaves the other
    // copies stale or conflicting while reporting success; creating only the
    // conventional key when the file uses another equivalent key writes a
    // second, conflicting superpowers entry.
    const populatedKeys = JSON_SERVER_ROOT_KEYS.filter((key) => isPlainObject(json[key]));
    const writeKeys: (typeof JSON_SERVER_ROOT_KEYS)[number][] = populatedKeys.filter(
        (key) => key === conventionalRootKey || (json[key] as Record<string, unknown>)["superpowers"] !== undefined
    );
    if (writeKeys.length === 0) writeKeys.push(conventionalRootKey as (typeof JSON_SERVER_ROOT_KEYS)[number]);

    if (json[conventionalRootKey] !== undefined && !isPlainObject(json[conventionalRootKey])) {
        throw new Error(`Existing JSON field "${conventionalRootKey}" must be an object`);
    }
    if (json[conventionalRootKey] === undefined && writeKeys.includes(conventionalRootKey as (typeof JSON_SERVER_ROOT_KEYS)[number])) {
        json[conventionalRootKey] = {};
    }

    if (remove) {
        // A file may carry the entry under any equivalent root key, so remove
        // from all of them instead of just the first match.
        let had = false;
        for (const key of JSON_SERVER_ROOT_KEYS) {
            const section = json[key];
            if (isPlainObject(section) && section["superpowers"] !== undefined) {
                delete section["superpowers"];
                had = true;
            }
        }
        if (!had) return existingContent;
    } else {
        let desired: Record<string, unknown>;
        if (customConfig) {
            desired = { ...customConfig };
        } else if (formatType === "json-servers") {
            desired = {
                command: cmd,
                args: args,
                type: "stdio",
            };
        } else if (formatType === "json-mcp") {
            desired = {
                type: "local",
                command: [cmd, ...args],
                enabled: true,
            };
        } else {
            desired = {
                command: cmd,
                args: args,
            };
        }

        // 與既有條目合併，保留使用者自行加入的欄位（env、envFile、disabled、
        // alwaysAllow、cwd 等）。舊行為以整塊覆蓋，重跑 setup 會直接刪掉這些設定。
        // Every write key gets the entry (mirrors remove).
        for (const key of writeKeys) {
            const section = json[key] as Record<string, unknown>;
            section["superpowers"] = mergeServerEntry(section["superpowers"], desired, formatType);
        }
    }

    const updated = stringifyJsonWithEol(json, existingContent);
    if (parsedSnapshot !== null && JSON.stringify(json) === parsedSnapshot) {
        return existingContent;
    }
    if (hadJsoncSyntax && updated !== existingContent) {
        process.stderr.write(
            "[superpowers-mcp] Warning: JSONC comments/trailing commas in the existing config were removed while updating it (the file is rewritten as plain JSON).\n"
        );
    }
    return updated;
}

/**
 * Prunes timestamped backups (`<file>.<epoch-ms>.bak`) created by safeWriteConfig,
 * keeping only the most recent `keep` entries so repeated `--backup` runs cannot
 * grow the config directory without bound. Cleanup is strictly best-effort: a
 * listing or unlink failure must never abort the config write that triggered it.
 */
function pruneOldBackups(targetFilePath: string, keep = 10): void {
    try {
        const dir = path.dirname(targetFilePath);
        const prefix = `${path.basename(targetFilePath)}.`;
        const suffix = ".bak";
        const backups = fs
            .readdirSync(dir)
            .filter((name) => {
                if (!name.startsWith(prefix) || !name.endsWith(suffix)) return false;
                const middle = name.slice(prefix.length, name.length - suffix.length);
                return /^\d+(?:\.[0-9a-f]+)?$/.test(middle);
            })
            .map((name) => {
                const full = path.join(dir, name);
                try {
                    return { full, mtimeMs: fs.statSync(full).mtimeMs };
                } catch {
                    return { full, mtimeMs: 0 };
                }
            })
            .sort((a, b) => b.mtimeMs - a.mtimeMs);
        for (const stale of backups.slice(keep)) {
            try {
                fs.unlinkSync(stale.full);
            } catch {
                // Best-effort: skip files we cannot remove (permissions, races).
            }
        }
    } catch {
        // Never fail the surrounding config write because cleanup was impossible.
    }
}

/**
 * Resolve a config path for containment checks. macOS often spells the same
 * directory as `/var/folders/...` or `/private/var/folders/...`; comparing a
 * realpathed root against an unresolved target rejects valid writes.
 */
function resolveConfigTargetPath(filePath: string): string {
    const resolved = path.normalize(path.resolve(filePath));
    try {
        return fs.realpathSync(resolved);
    } catch {
        let probe = resolved;
        for (;;) {
            const parent = path.dirname(probe);
            if (parent === probe) {
                return resolved;
            }
            try {
                const realParent = fs.realpathSync(parent);
                return path.join(realParent, path.relative(parent, resolved));
            } catch {
                probe = parent;
            }
        }
    }
}

function isUnderAllowedRoot(
    targetPath: string,
    allowedRoots: string[],
    foldCase: (value: string) => string
): boolean {
    const resolvedTarget = resolveConfigTargetPath(targetPath);
    return allowedRoots.some((rootPath) => {
        if (!rootPath) return false;
        let canonicalRoot = path.resolve(rootPath);
        try {
            canonicalRoot = fs.realpathSync(canonicalRoot);
        } catch {
            /* lexical fallback */
        }
        const relative = path.relative(foldCase(canonicalRoot), foldCase(resolvedTarget));
        return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
    });
}

/**
 * Performs an atomic, conflict-detecting write within explicit allowed roots.
 * Final-file symlinks are preserved when their canonical target stays in-bounds.
 */
export function safeWriteConfig(
    configPath: string,
    newContent: string,
    backup = false,
    allowedRoots: string[] = [],
    expectedContent?: string | null,
    platform: string = os.platform()
): void {
    // Path comparisons are case-insensitive only where the filesystem is
    // (win32/darwin); elsewhere (Linux) compare exact case so `/ETC/...` is
    // not mistaken for the protected `/etc`.
    const foldCase = (value: string): string =>
        platform === "win32" || platform === "darwin" ? value.toLowerCase() : value;
    if (allowedRoots.length === 0) {
        throw new Error("safeWriteConfig requires at least one allowed destination root");
    }
    let targetFilePath = configPath;
    let sawSymlink = false;
    try {
        const stat = fs.lstatSync(configPath, { throwIfNoEntry: false });
        if (stat && stat.isSymbolicLink()) {
            sawSymlink = true;
            try {
                targetFilePath = fs.realpathSync(configPath);
            } catch (_err) {
                // If symlink target does not exist yet (dangling symlink), resolve relative to symlink dirname
                const linkTarget = fs.readlinkSync(configPath);
                targetFilePath = path.resolve(path.dirname(configPath), linkTarget);
            }
            const normalizedTarget = foldCase(path.normalize(path.resolve(targetFilePath)));
            const tempDir = foldCase(path.normalize(path.resolve(os.tmpdir())));
            const isInsideTemp = normalizedTarget === tempDir || normalizedTarget.startsWith(tempDir + path.sep);
            const unsafePrefixes = [
                "/etc", "/bin", "/sbin", "/usr", "/root", "/sys", "/proc", "/dev",
                "/private/etc",
                "c:\\windows"
            ];
            if (!isInsideTemp && (
                unsafePrefixes.some((p) => normalizedTarget === p || normalizedTarget.startsWith(p + path.sep)) ||
                normalizedTarget === "/var" || (normalizedTarget.startsWith("/var" + path.sep) && !normalizedTarget.startsWith("/var/folders" + path.sep)) ||
                normalizedTarget === "/private/var" || (normalizedTarget.startsWith("/private/var" + path.sep) && !normalizedTarget.startsWith("/private/var/folders" + path.sep))
            )) {
                throw new Error(`Refusing to write to unsafe symlink target: ${targetFilePath}`);
            }
            // In-home sensitive targets must never be written through a symlinked
            // config path, even though they are not system-wide protected prefixes.
            const homeCanonical = foldCase(path.normalize(path.resolve(os.homedir())));
            const sensitiveSegments = [".ssh", ".gnupg", ".aws", ".pki", `.config${path.sep}gh`];
            const sensitiveTarget = sensitiveSegments.some((segment) => {
                const dir = `${homeCanonical}${path.sep}${foldCase(segment)}`;
                return normalizedTarget === dir || normalizedTarget.startsWith(dir + path.sep);
            });
            if (sensitiveTarget) {
                throw new Error(`Refusing to write to sensitive symlink target: ${targetFilePath}`);
            }
        }
    } catch (_lstatErr) {
        // Re-throw both refusal reasons: matching only the "unsafe" message
        // would swallow the "sensitive symlink target" refusal and re-report
        // it as a generic resolution failure (L7).
        if (_lstatErr instanceof Error && (_lstatErr.message.includes("Refusing to write to unsafe symlink target") ||
            _lstatErr.message.includes("sensitive symlink target"))) {
            throw _lstatErr;
        }
        if (sawSymlink) {
            // Falling back to configPath here would make renameSync replace the
            // user's symlink with a regular file, silently destroying it.
            const msg = _lstatErr instanceof Error ? _lstatErr.message : String(_lstatErr);
            throw new Error(`Cannot safely resolve symlink target for ${configPath}: ${msg}`);
        }
        // Fall back to original configPath if stat fails
    }

    const configDir = path.dirname(targetFilePath);
    const protectedPrefixes = [
        "/etc", "/bin", "/sbin", "/usr", "/root", "/sys", "/proc", "/dev", "/private/etc", "c:\\windows"
    ];
    const isProtectedTarget = (lowerTarget: string): boolean =>
        protectedPrefixes.some(
            (prefix) => lowerTarget === prefix || lowerTarget.startsWith(prefix + path.sep)
        ) || lowerTarget === "/var" ||
        (lowerTarget.startsWith("/var" + path.sep) && !lowerTarget.startsWith("/var/folders" + path.sep)) ||
        lowerTarget === "/private/var" ||
        (lowerTarget.startsWith("/private/var" + path.sep) && !lowerTarget.startsWith("/private/var/folders" + path.sep));
    // Pre-mkdir validation gate: the checks below run again on canonical paths
    // after mkdir and gate the actual write, but without this gate a rejected
    // write still created its parent directories as a side effect. Lexical
    // checks first (the directory may not exist yet, so it cannot be
    // canonicalized); symlinks are still resolved by the canonical pass below.
    {
        const lexicalTarget = foldCase(path.normalize(path.resolve(targetFilePath)));
        if (isProtectedTarget(lexicalTarget)) {
            throw new Error(`Refusing to write to unsafe configuration target: ${targetFilePath}`);
        }
        const lexicallyAllowed = isUnderAllowedRoot(targetFilePath, allowedRoots, foldCase);
        if (!lexicallyAllowed) {
            throw new Error(`Refusing to write configuration outside allowed roots: ${targetFilePath}`);
        }
    }
    if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir, { recursive: true, mode: 0o700 });
        // `mode` does not reliably apply on every platform (nor to
        // pre-existing parents); re-assert it best-effort without ever
        // breaking setup where chmod has no meaning.
        try {
            fs.chmodSync(configDir, 0o700);
        } catch {
            // Ignore: platforms without POSIX chmod semantics.
        }
    }

    const canonicalDir = fs.realpathSync(configDir);
    const canonicalDirStat = fs.statSync(canonicalDir);
    targetFilePath = path.join(canonicalDir, path.basename(targetFilePath));
    const canonicalTarget = foldCase(path.normalize(path.resolve(targetFilePath)));
    const canonicalTempDir = foldCase(path.normalize(path.resolve(os.tmpdir())));
    const insideTemp = canonicalTarget === canonicalTempDir || canonicalTarget.startsWith(canonicalTempDir + path.sep);
    const protectedTarget = isProtectedTarget(canonicalTarget);
    if (!insideTemp && protectedTarget) {
        throw new Error(`Refusing to write to unsafe configuration target: ${targetFilePath}`);
    }
    const insideAllowedRoot = isUnderAllowedRoot(targetFilePath, allowedRoots, foldCase);
    if (!insideAllowedRoot) {
        throw new Error(`Refusing to write configuration outside allowed roots: ${targetFilePath}`);
    }

    let fileMode = 0o600;
    const targetExists = fs.existsSync(targetFilePath);
    if (targetExists) {
        try {
            // Inherit only the owner read/write bits: replaying the full mode
            // could preserve group/other permissions the tool should not grant.
            fileMode = fs.statSync(targetFilePath).mode & 0o600;
            if (fileMode === 0) fileMode = 0o600;
        } catch (_statErr) {
            // Keep default fileMode 0o600
        }
    }

    // Atomic write via temp file in target directory using cryptographically random suffix & wx flag
    const randomSuffix = crypto.randomBytes(8).toString("hex");
    const tmpPath = path.join(canonicalDir, `.tmp.${path.basename(targetFilePath)}.${process.pid}.${randomSuffix}`);
    try {
        fs.writeFileSync(tmpPath, newContent, { encoding: "utf8", mode: fileMode, flag: "wx" });
        const currentExists = fs.existsSync(targetFilePath);
        if (expectedContent === null && currentExists) {
            throw new Error("Configuration changed concurrently before it could be created");
        }
        if (expectedContent !== undefined && expectedContent !== null) {
            if (!currentExists || fs.readFileSync(targetFilePath, "utf8") !== expectedContent) {
                throw new Error("Configuration changed concurrently; refusing to overwrite newer content");
            }
        }
        const confirmedDir = fs.realpathSync(configDir);
        const confirmedDirStat = fs.statSync(confirmedDir);
        if (
            confirmedDir !== canonicalDir ||
            confirmedDirStat.dev !== canonicalDirStat.dev ||
            confirmedDirStat.ino !== canonicalDirStat.ino
        ) {
            throw new Error("Configuration directory changed while writing");
        }
        // Backed up only once every check has passed, so a refused write neither
        // leaves a .bak behind nor prunes the existing backup history.
        if (backup && targetExists) {
            const original = fs.readFileSync(targetFilePath, "utf8");
            // Random suffix plus `wx`: concurrent writes must never share a backup name.
            const backupPath = `${targetFilePath}.${Date.now()}.${crypto.randomBytes(4).toString("hex")}.bak`;
            try {
                fs.writeFileSync(backupPath, original, { encoding: "utf8", mode: fileMode, flag: "wx" });
            } catch (bakErr: unknown) {
                const msg = bakErr instanceof Error ? bakErr.message : String(bakErr);
                throw new Error(`Failed to create safe backup before write: ${msg}`);
            }
            pruneOldBackups(targetFilePath);
        }
        fs.renameSync(tmpPath, targetFilePath);
    } catch (writeErr) {
        try {
            if (fs.existsSync(tmpPath)) {
                fs.unlinkSync(tmpPath);
            }
        } catch (_cleanErr) {
            // Best effort cleanup of temp file
        }
        throw writeErr;
    }
}

/**
 * Maximum config file size read by runSetup (M7). An unbounded read lets a
 * huge (or sparse/adversarial) file exhaust memory; oversized files fail
 * closed with an error instead.
 */
const MAX_CONFIG_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Reads an existing config file with bounded memory and no blocking.
 *
 * The path is opened non-blocking and type-checked on the descriptor itself
 * (fstat), so a FIFO/device/directory planted at the config path is refused
 * instead of hanging setup in a synchronous read, and there is no
 * stat-then-open race. The read is chunked and stops one byte past the limit,
 * so a file that grows mid-read cannot exhaust memory either.
 */
function readConfigFileBounded(configPath: string): string {
    const fd = fs.openSync(configPath, fs.constants.O_RDONLY | (fs.constants.O_NONBLOCK ?? 0));
    try {
        const info = fs.fstatSync(fd);
        if (!info.isFile()) {
            throw new Error(`Refusing to read non-regular config file ${configPath}`);
        }
        if (info.size > MAX_CONFIG_FILE_SIZE) {
            throw new Error(`Refusing to read oversized config file ${configPath} (${info.size} bytes, limit ${MAX_CONFIG_FILE_SIZE} bytes)`);
        }
        const chunks: Buffer[] = [];
        let total = 0;
        const chunk = Buffer.allocUnsafe(64 * 1024);
        for (;;) {
            const read = fs.readSync(fd, chunk, 0, chunk.length, null);
            if (read === 0) break;
            total += read;
            if (total > MAX_CONFIG_FILE_SIZE) {
                throw new Error(`Refusing to read oversized config file ${configPath} (exceeds limit ${MAX_CONFIG_FILE_SIZE} bytes)`);
            }
            chunks.push(Buffer.from(chunk.subarray(0, read)));
        }
        return Buffer.concat(chunks, total).toString("utf8");
    } finally {
        fs.closeSync(fd);
    }
}

export interface SetupOptions {
    platform?: string;
    homeDir?: string;
    appData?: string;
    localAppData?: string;
    dryRun?: boolean;
    remove?: boolean;
    bun?: boolean;
    backup?: boolean;
    target?: string | null;
}

export interface ServerLaunchCommand {
    command: string;
    args: string[];
}

declare const __SUPERPOWERS_MCP_VERSION__: string;

const PACKAGE_VERSION =
    typeof __SUPERPOWERS_MCP_VERSION__ === "string" &&
    __SUPERPOWERS_MCP_VERSION__ !== "0.0.0-unbundled"
        ? __SUPERPOWERS_MCP_VERSION__
        : "";
const PACKAGE_SPEC = PACKAGE_VERSION ? `superpowers-mcp@${PACKAGE_VERSION}` : "superpowers-mcp";

export function serverLaunchCommand(platform: string, useBun: boolean): ServerLaunchCommand {
    const runner = useBun ? "bunx" : "npx";
    const packageArgs = useBun
        ? [PACKAGE_SPEC]
        : ["-y", "--prefer-offline", PACKAGE_SPEC];
    if (platform === "win32") {
        // npm/bunx install as .cmd/.ps1 shims on Windows. A .cmd file cannot be
        // spawned directly by Node without shell:true, while MCP clients must
        // preserve stdio and therefore normally use shell:false.
        return {
            command: "cmd.exe",
            args: ["/d", "/s", "/c", runner, ...packageArgs],
        };
    }
    return {
        command: runner,
        args: packageArgs,
    };
}

export interface SetupResult {
    target: string;
    name: string;
    path: string;
    status: "created" | "updated" | "up-to-date" | "removed" | "error";
    message: string;
}

/**
 * Main setup runner.
 */
export async function runSetup(options: SetupOptions = {}): Promise<SetupResult[]> {
    const platform = options.platform || os.platform();
    const homeDir = options.homeDir || os.homedir();
    const appData = options.appData || process.env.APPDATA;
    const localAppData = options.localAppData || process.env.LOCALAPPDATA;
    const isDryRun = !!options.dryRun;
    const isRemove = !!options.remove;
    const useBun = !!options.bun;
    const explicitTarget = options.target ? options.target.toLowerCase() : null;

    const { command: cmd, args } = serverLaunchCommand(platform, useBun);

    const results: SetupResult[] = [];

    if (!explicitTarget) {
        throw new Error(
            `No target client specified. Please specify which client to configure using --target <${Object.keys(HARNESS_CONFIGS).join("|")}>.`
        );
    }

    const matchedKey = Object.keys(HARNESS_CONFIGS).find(
        (k) => k === explicitTarget || HARNESS_CONFIGS[k].aliases.includes(explicitTarget)
    );
    if (!matchedKey) {
        throw new Error(
            `Unknown harness target: "${explicitTarget}". Supported targets: ${Object.keys(HARNESS_CONFIGS).join(", ")}`
        );
    }
    const targets = [matchedKey];

    for (const key of targets) {
        const harness = HARNESS_CONFIGS[key];
        // Path resolution is inside the per-target try below so a throwing
        // getConfigPath surfaces as a per-target error, not an unhandled rejection.
        let configPath = "";

        try {
            configPath = harness.getConfigPath(platform, homeDir, appData, localAppData);

            const fileExists = fs.existsSync(configPath);

            // If removing and file does not exist, return up-to-date idempotently without creating files
            if (isRemove && !fileExists) {
                results.push({
                    target: key,
                    name: harness.name,
                    path: configPath,
                    status: "up-to-date",
                    message: "Already not configured (file does not exist)",
                });
                continue;
            }

            let originalContent = "";
            if (fileExists) {
                // Regular-file + size cap enforced on the opened descriptor (M7).
                originalContent = readConfigFileBounded(configPath);
            }

            let newContent = "";
            if (harness.type === "yaml") {
                newContent = updateYamlConfig(originalContent, cmd, args, isRemove, harness.yamlProfile);
            } else if (harness.type === "toml") {
                newContent = updateTomlConfig(originalContent, cmd, args, isRemove);
            } else {
                const serverConfig = typeof harness.defaultConfig === "function" ? harness.defaultConfig(cmd, args) : undefined;
                newContent = updateJsonConfig(originalContent, harness.type, cmd, args, isRemove, serverConfig, harness.serverPath);
            }

            if (originalContent === newContent && fileExists) {
                results.push({
                    target: key,
                    name: harness.name,
                    path: configPath,
                    status: "up-to-date",
                    message: isRemove ? "Already not configured" : "Already configured and up-to-date",
                });
                continue;
            }

            if (!isDryRun) {
                // Rewriting JSON drops comments, so a commented config (or a .jsonc
                // file, which is comments-by-convention) always gets a backup, even
                // without --backup. Pass --backup explicitly to skip this warning.
                let useBackup = !!options.backup;
                if (!useBackup && fileExists && harness.type.startsWith("json") &&
                    (configPath.endsWith(".jsonc") || containsJsoncSyntax(originalContent))) {
                    useBackup = true;
                    process.stderr.write(
                        `[superpowers-mcp] Warning: ${configPath} contains JSONC comments that the rewrite will strip; creating a backup anyway (recommend passing --backup).\n`
                    );
                }
                safeWriteConfig(
                    configPath,
                    newContent,
                    useBackup,
                    [...new Set([homeDir, appData || "", localAppData || "", xdgConfigHome(homeDir)])],
                    fileExists ? originalContent : null,
                    platform
                );
            }

            results.push({
                target: key,
                name: harness.name,
                path: configPath,
                status: isRemove ? "removed" : fileExists ? "updated" : "created",
                message: isDryRun
                    ? `[Dry Run] Would ${isRemove ? "remove from" : fileExists ? "update" : "create"} ${configPath}`
                    : `Successfully ${isRemove ? "removed from" : fileExists ? "updated" : "configured"}!`,
            });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            results.push({
                target: key,
                name: harness.name,
                path: configPath,
                status: "error",
                message: msg,
            });
        }
    }

    return results;
}

/**
 * CLI parser and runner.
 */
export async function runSetupCli(argv = process.argv.slice(2)): Promise<void> {
    let printConfig = false;
    const options: SetupOptions = {
        dryRun: false,
        remove: false,
        bun: false,
        backup: false,
        target: null,
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "setup" || arg === "install" || arg === "--setup") {
            continue;
        } else if (arg === "--print-config") {
            printConfig = true;
        } else if (arg === "--dry-run") {
            options.dryRun = true;
        } else if (arg === "--remove" || arg === "--uninstall") {
            options.remove = true;
        } else if (arg === "--bun") {
            options.bun = true;
        } else if (arg === "--backup") {
            options.backup = true;
        } else if (arg === "--target" || arg === "-t") {
            const nextVal = argv[i + 1];
            if (!nextVal || nextVal.startsWith("-")) {
                console.error("❌ Error: Missing value for --target flag.\n");
                process.exitCode = 1;
                return;
            }
            if (options.target !== null) {
                console.error("❌ Error: --target was specified more than once. Configure one client per invocation.\n");
                process.exitCode = 1;
                return;
            }
            options.target = argv[++i];
        } else if (arg.startsWith("--target=")) {
            // Slice past the FIRST `=` only: split("=")[1] would silently drop
            // everything from a second `=` (`--target=a=b` -> `a`) (L8).
            const val = arg.slice(arg.indexOf("=") + 1);
            if (!val) {
                console.error("❌ Error: Missing value for --target flag.\n");
                process.exitCode = 1;
                return;
            }
            if (options.target !== null) {
                console.error("❌ Error: --target was specified more than once. Configure one client per invocation.\n");
                process.exitCode = 1;
                return;
            }
            options.target = val;
        } else if (arg === "--help" || arg === "-h") {
            printHelp();
            return;
        } else if (arg.startsWith("-")) {
            console.error(`❌ Error: Unknown option "${arg}". Use --help for usage.\n`);
            process.exitCode = 1;
            return;
        } else if (!options.target) {
            options.target = arg;
        } else {
            // 舊行為會靜默忽略多餘的位置參數，例如 `setup copilot cursor`
            // 只會設定 copilot，cursor 被無聲丟棄。
            console.error(`❌ Error: Unexpected argument "${arg}". Use --help for usage.\n`);
            process.exitCode = 1;
            return;
        }
    }

    if (printConfig) {
        if (options.target || options.remove || options.backup || options.dryRun) {
            console.error("--print-config supports only --bun; omit target and file-operation flags.");
            process.exitCode = 1;
            return;
        }
        console.log(JSON.stringify({
            mcpServers: {
                superpowers: serverLaunchCommand(os.platform(), !!options.bun),
            },
        }, null, 2));
        return;
    }

    console.log("\n========================================================");
    console.log("⚡ Superpowers MCP - Targeted Client Setup");
    console.log("========================================================\n");

    if (!options.target) {
        console.log("Please select which AI Agent client you would like to configure:\n");
        console.log("  npx -y superpowers-mcp setup --target lmstudio   # LM Studio (~/.lmstudio/mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target roo        # Roo Code in VS Code Desktop");
        console.log("  npx -y superpowers-mcp setup --print-config      # JSON for desktop app import");
        console.log("  npx -y superpowers-mcp setup --target antigravity # Antigravity (~/.gemini/config/mcp_config.json)");
        console.log("  npx -y superpowers-mcp setup --target pi-desktop  # Pi Desktop / Pi Agent (~/.pi/agent/mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target cursor     # Cursor (~/.cursor/mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target copilot    # GitHub Copilot (VS Code mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target copilot-insiders # GitHub Copilot (VS Code Insiders mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target hermes     # Hermes Desktop / Agent");
        console.log("  npx -y superpowers-mcp setup --target kimi       # Kimi Work / Kimi Code");
        console.log("  npx -y superpowers-mcp setup --target claude     # Claude Desktop");
        console.log("  npx -y superpowers-mcp setup --target devin      # Devin Desktop (formerly Windsurf)");
        console.log("  npx -y superpowers-mcp setup --target qwenpaw    # QwenPaw / CoPaw (~/.qwenpaw/config.json)");
        console.log("  npx -y superpowers-mcp setup --target cline      # Cline (~/.../cline_mcp_settings.json)");
        console.log("  npx -y superpowers-mcp setup --target kilo       # Kilo Code (~/.config/kilo/kilo.jsonc)");
        console.log("  npx -y superpowers-mcp setup --target qoder      # Qoder (~/.qoder/settings.json)");
        console.log("  npx -y superpowers-mcp setup --target kiro       # Kiro (~/.kiro/settings/mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target trae       # Trae (~/.../Trae/User/mcp.json)");
        console.log("  npx -y superpowers-mcp setup --target codex      # Codex (~/.codex/config.toml)");
        console.log("  npx -y superpowers-mcp setup --target openclaw   # OpenClaw (~/.openclaw/openclaw.json)");
        console.log("  npx -y superpowers-mcp setup --target goose      # Goose (~/.config/goose/config.yaml)\n");
        console.log("💡 Tip:");
        console.log("   You can run this setup command from ANY folder on your system.");
        console.log("   It automatically targets your global config files (~/...) without needing to clone this repo.\n");
        console.log("💡 Privacy & Safety:");
        console.log("   Superpowers MCP only configures the specific client you explicitly choose.");
        console.log("   It will NEVER silently scan or modify unselected environments.\n");
        // --target 是必填參數：缺少時是使用錯誤，應以非零離開碼結束，
        // 否則 shell 腳本與 CI 會誤判為設定成功。
        process.exitCode = 1;
        return;
    }

    try {
        const results = await runSetup(options);

        let successCount = 0;
        let errorCount = 0;

        for (const res of results) {
            const icon =
                res.status === "created" || res.status === "updated" || res.status === "removed"
                    ? "✅"
                    : res.status === "up-to-date"
                    ? "✨"
                    : "❌";

            console.log(`${icon} [${res.name}] (${res.status})`);
            console.log(`   Path: ${res.path}`);
            console.log(`   Info: ${res.message}\n`);

            if (res.status === "created" || res.status === "updated" || res.status === "up-to-date" || res.status === "removed") {
                successCount++;
            } else if (res.status === "error") {
                errorCount++;
            }
        }

        console.log("--------------------------------------------------------");
        if (errorCount > 0) {
            console.error(`⚠️ Setup finished with errors: ${errorCount} failure(s), ${successCount} succeeded.`);
            // 使用 exitCode 而非 process.exit()：串接管道（例如 npx ... setup | tail）
            // 時 stdout/stderr 是非同步寫入，process.exit() 會截斷尚未送出的輸出。
            process.exitCode = 1;
            return;
        }

        console.log(`🎉 Setup complete! ${successCount} environment(s) ready.\n`);
        if (options.remove) {
            console.log("Next: restart or reload the configured client so it drops the old MCP server.");
        } else if (options.dryRun) {
            console.log("Next: review the preview, then rerun without --dry-run to apply it.");
            console.log("After applying, restart or reload the client, enable the Superpowers server if needed, and verify with: \"Use list_skills.\"");
        } else {
            console.log("Next: restart or reload the configured client and enable the Superpowers server if needed.");
            console.log("Verify the connection by asking: \"Use list_skills to list the Superpowers skills.\"");
            console.log("Then select the session-start prompt when the client exposes MCP prompts.");
        }
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`❌ Setup failed: ${msg}\n`);
        process.exitCode = 1;
    }
}

function printHelp(): void {
    console.log(`
Superpowers MCP - Targeted Global Setup

Usage:
  npx -y superpowers-mcp setup --target <name> [options]

Options:
  --target, -t <name>   Configure specific harness (Required):
                        antigravity (agy, gemini), pi-desktop (pi, pi-agent), cursor,
                        copilot (vscode), copilot-insiders (vscode-insiders, code-insiders, insiders),
                        hermes, kimi, claude, devin (windsurf),
                        qwenpaw (qwen-paw, copaw), cline (claude-dev), kilo (kilocode),
                        qoder, kiro (kiro-code), trae, lmstudio (lm-studio), roo (roo-code, roocode),
                        codex, openclaw (open-claw), goose
  --print-config        Print importable mcpServers JSON without writing files (optional --bun)
  --bun                 Use "bunx" instead of "npx" in server commands
  --backup              Create a timestamped .bak backup before modifying (Default: false, zero-pollution)
  --remove              Remove superpowers MCP configuration from target
  --dry-run             Preview changes without writing files
  --help, -h            Show this help message

Examples:
  npx -y superpowers-mcp setup --target antigravity # Configure Antigravity only
  npx -y superpowers-mcp setup --target pi-desktop  # Configure Pi Desktop / Pi Agent only
  npx -y superpowers-mcp setup --target cursor      # Configure Cursor only
  npx -y superpowers-mcp setup --target copilot     # Configure GitHub Copilot (VS Code) only
  npx -y superpowers-mcp setup --target copilot-insiders # Configure GitHub Copilot (VS Code Insiders) only
  npx -y superpowers-mcp setup --target hermes      # Configure Hermes Desktop only
  npx -y superpowers-mcp setup --target kimi        # Configure Kimi Work only
  npx -y superpowers-mcp setup --target claude      # Configure Claude Desktop only
  npx -y superpowers-mcp setup --target devin       # Configure Devin Desktop (Windsurf) only
  npx -y superpowers-mcp setup --target qwenpaw     # Configure QwenPaw only
  npx -y superpowers-mcp setup --target cline       # Configure Cline only
  npx -y superpowers-mcp setup --target kilo        # Configure Kilo Code only
  npx -y superpowers-mcp setup --target qoder       # Configure Qoder only
  npx -y superpowers-mcp setup --target kiro        # Configure Kiro only
  npx -y superpowers-mcp setup --target trae        # Configure Trae only
  npx -y superpowers-mcp setup --target codex       # Configure Codex only
  npx -y superpowers-mcp setup --target openclaw    # Configure OpenClaw only
  npx -y superpowers-mcp setup --target goose       # Configure Goose only

Any Directory:
  You can run this command from ANY directory on your machine.
  It automatically resolves global configuration paths based on your user home folder.

Privacy & Safety:
  Superpowers MCP only touches the client you explicitly choose.
  It never bulk-modifies your environment without your consent.
`);
}
