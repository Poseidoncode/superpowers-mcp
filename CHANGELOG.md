# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

> **Versioning:** `major.minor` follows the upstream obra/superpowers release this fork is synced to; the last number is
> this fork's own release counter for that upstream version and restarts at 1 when upstream's major or minor changes.
> 7.1.1 is the first release synced to upstream v7.1.0. Upstream patch releases are not tracked in the version number,
> and fork-only breaking changes cannot use the major number, so they are flagged in these notes. Versions up to 6.7.0
> used the earlier independent numbering.

### Added

- `list_skills` and `read_skill` declare read-only MCP tool annotations, so clients that honor them can treat both
  tools as safe to call.

### Fixed

- A skill added while the server is running now resolves on the first lookup. Previously the first lookup after the
  cache revalidation interval could report the new skill as unknown.
- Resource and prompt reads keep the "Skills directory path was replaced; restart the MCP server." message instead of
  hiding it behind a generic error. Unknown tool and prompt names are clipped before being echoed back.
- `start-server.sh` in background mode reports `Server exited before startup` as soon as the companion server dies,
  matching `start-server.ps1`, instead of waiting 15 seconds and reporting a timeout.
- Codex setup no longer writes an invalid `config.toml` when `superpowers` already exists under `[mcp_servers]` as an
  inline table (now refused with instructions) or only as `superpowers.env.*` keys, or when `command` / `args` are quoted.
- Codex `--remove` now removes inline, dotted and detached sub-table entries instead of reporting "not configured" or
  leaving a server without a command, and keeps a comment written above the next table.

### Security

- Raised the `hono` override floor to 4.13.28 (GHSA-fchq-xxfc-3c5m, low). It is a build-time transitive dependency and
  is not part of the shipped bundle.

## [7.1.2] - 2026-12-22

Setup, brainstorming-companion and routing fixes. No change to tool names, schemas or the Node 20 minimum.

### Fixed

- Local `scripts/install.sh` / `install.ps1` setup now works from a fresh clone without preinstalled dev
  dependencies by shipping a checked-in setup bundle. `--dry-run` uses that same bundle instead of ending in a
  false-success “not built” state.
- Bun-selected installers now also generate `bunx` client configuration. Generated npx configuration pins the
  current `superpowers-mcp` version and uses `--prefer-offline`; setup output prints restart, enablement and
  verification steps.
- Workflow prompts and `list_skills` now default agents to section outlines, skill metadata revalidation uses
  watchers plus a longer fallback interval, and scenario routing recognizes common “stuck/janky/laggy” wording.
- The brainstorming companion returns after a short readiness check, exposes an authenticated health URL, cleans
  state on signals, reuses one active server per project by default, reconnects within five seconds, and gives
  browser clicks immediate sent/queued feedback. Project sessions remain persistent even when the project lives
  under the OS temp directory.
- Scenario routing no longer sends unrelated requests to Performance Optimization: Korean `렉` and Japanese `ラグ`
  no longer match inside 디렉토리 / 컬렉션 / フラグ, and `stuck` / `hang` / `freeze` / `frozen` only count when a
  UI, app, server, editor, page, browser, screen, site or system is the subject ("I'm stuck on this bug" and "freeze
  dependency versions" now reach the debugging pipeline). `卡住` / `卡死` were removed for the same reason.
- Brainstorming companion launcher: the post-start liveness check is about 1 second again, so a harness that reaps
  background children right after launch is reported instead of handing out a dead URL; stale `.start-lock`
  takeover is atomic (rename, verify owner, restore if a fresh lock was taken) and treats a live process owned by
  another user as alive; the PowerShell launcher retries on `UnauthorizedAccessException` while a lock deletion is
  pending. `/health` no longer counts as activity, so polling it cannot defeat the idle shutdown, and a screen
  over 5 MiB now logs why it was skipped.
- `SkillsManager` falls back to the 1-second cache revalidation interval when it cannot watch every skill directory
  (more than 64 skills, or a watcher failed); the 5-second interval applies only with complete watcher coverage. On Windows, directory watchers are not used
  (a watched directory cannot be renamed), so the 1-second interval always applies there.
- PowerShell launcher: a second `start-server.ps1` run in a fresh session no longer fails with "Failed to stop the
  previous brainstorm companion" (`$LASTEXITCODE` was `$null`, and `$null -ne 0` is true).

## [7.1.1] - 2026-12-15

Upstream sync (obra/superpowers v7.1.0 safety and authoring fixes), leaner tool descriptions and SDD prompt
templates, a faster test run, and a **Node 20 minimum**. Breaking for installs: `engines.node` is now `>=20`, so Node 18
fails npm's engine check. The full feature pipeline now serves about 89.2K characters (about 22.3K tokens, up from
about 82.9K in 6.7.0) because the upstream sync added content; the token-budget test still passes.

### Fixed

- **`systematic-debugging`**: the "3+ fixes failed" pointer now says "Phase 4, step 5" (there is no Phase 4.5 heading).
  (Upstream obra/superpowers v7.1.0)
- **`using-git-worktrees`**: the create-worktree example no longer assigns to `path` (in zsh that also changes `PATH`
  and leaves the shell unable to find `git`); `poetry install` now runs only when `poetry.lock` or `[tool.poetry]` exists.
  (Upstream obra/superpowers v7.1.0)
- **`using-git-worktrees`**: records `START_HEAD` and verifies a natively created worktree contains it (`DIVERGED:`
  stops for a decision); the ignore check uses the chosen directory and is skipped for external paths; multi-repo
  plans get a matching worktree per repo.
- **`systematic-debugging`**: `defense-in-depth.md` temp-dir guard no longer accepts sibling paths that merely share
  the prefix; `condition-based-waiting.md` example default fixed.
- **`writing-skills/render-graphs.js`**: exits non-zero when any diagram fails to render.
- **`review-package` / `task-done`** (+ `.ps1`): BASE/HEAD must resolve to commits, not just any object.
- **`requesting-code-review`**: placeholders match `code-reviewer.md` (`[BASE_SHA]`), removed the duplicate
  per-task review trigger inside plan execution.

### Changed

- **`brainstorming` replaced with upstream v7.1.0's rewrite (#2756)**: ask a question only when the answer would change
  what gets built and neither the request nor the project answers it; look in the project first; the first reply
  echoes the request back with findings; a change that fits in one message (the actual lines) is shown and needs no
  design doc or plan; small standalone one-file things are built with their defaults stated; the spec commit names
  only its own file. `SKILL.md` goes from 19,925 to 17,707 bytes. **Behaviour change**: the fork's earlier
  "Establish Shared Understanding" stage, three-path router and Planning-Handoff Review (scored readiness review,
  `references/planning-handoff-review.md`, removed) no longer exist. `tests/upstream_sync_test.js` tests 3, 3b, 7 and 8
  now assert the new structure; `docs/skill-compositions*.md` row 1 no longer mentions the handoff review.
- **Visual companion synced to upstream v7.1.0 (#2756, #2738)**: `helper.js` makes non-native `[data-choice]` elements
  keyboard-operable (`role="button"`, `tabindex="0"`, `aria-pressed`, Enter/Space) and `frame-template.html` gains
  `:focus-visible` outlines and vertically stacked `.card-image` children; `start-server.sh` rejects a flag with no value
  (`require_flag_value`) and runs in the foreground inside Cursor's agent shell (which reaps detached children);
  `visual-companion.md` documents Cursor and passes the session directory to `stop-server`. Fork behaviour kept:
  cookie-based WebSocket auth, DOM-built tombstone, `helper.js` calling `toggleSelect` itself (no inline `onclick`).
  The PowerShell start script is unchanged (no Cursor auto-foreground there).
- **Tests**: `tests/brainstorming/test-start-server-upstream-parity.sh` and `test-helper-upstream-parity.js` run upstream's
  own v7.1.0 tests against these files (6 documented known divergences in the helper test).
- **Plan executors synced to upstream v7.1.0 (#2744, #2630, #2642, #2342)**: `task-brief` prepends the plan header
  (its Global Constraints bind every task) to each brief and ends the last task's brief at the next plan-level
  heading; `sdd-workspace` claims workspaces atomically, disambiguates same-named plans and finds the workspace of
  a plan file that was deleted mid-run; `task-start`, `task-done` and `review-package` run their helpers through
  `bash` (survives stripped exec bits), `task-done` ledgers `exit 0 — <last line> (log: task-<N>-tests.log)`,
  `review-package` lists full commit messages. The final review first runs the plan's closing-section checks, and the
  final message lists "Deferred minors". Fork behaviour kept: task IDs must be alphanumeric (usage error, exit 2),
  a fence hiding the requested task exits 4, and `sdd-repo` keeps its two separate not-a-repository messages.
- **PowerShell helpers** (`task-brief.ps1`, `sdd-workspace.ps1`, `review-package.ps1`, `task-done.ps1`) were ported by hand to
  the same behaviour (plan header, closing-heading stop, atomic workspace claim, deleted-plan recovery, new ledger
  format). They were **not executed** when written (no `pwsh` locally); the first run is the Windows CI job.
- **Upstream baseline** (`tests/upstream-sync-baseline.json`) re-recorded at obra/superpowers v7.1.0 (`522986d`). Not adopted:
  the new SDD references `preflight.md`, `resuming.md` and `cannot-verify.md` (the fork splits SDD differently);
  the drift report lists them as new upstream files.
- **Tests**: `tests/sdd/test-sdd-upstream-parity.sh` and `tests/executing-plans/test-executing-plans-upstream-parity.sh`
  run upstream's own v7.1.0 test files against these scripts (19 documented `KNOWN_DIVERGENCES`).
- **`using-superpowers/references`**: `codex-tools.md`, `gemini-tools.md`, `hermes-tools.md` and `muse-tools.md` synced
  to upstream v7.1.0 (Gemini `write_todos` "when exposed", legacy `save_memory` row removed, Muse `read_skill`
  wording). 
- **Node 20 minimum**: `engines.node` is now `>=20` (Node 18 is end-of-life); the bundle targets `node20` and CI
  runs Node 20 and 22. Users on Node 18 must upgrade.
- **Test runner**: `scripts/run-tests.js` runs suites concurrently (up to 4; serial on Windows; `--jobs N` / `--serial`
  to override) with per-suite buffered output, cutting `npm test` from about 50s to about 31s locally.
  A new test checks README badges and `package-lock.json` against the `package.json` version.
- **`systematic-debugging`** keeps the Phase 4 failing test as the regression test and requires it to fail for the
  root cause; **`verification-before-completion`** adds a "Docs current" row (search docs/CHANGELOG for the changed
  behavior before claiming completion).
- **Per-session token cost**: `read_skill`/`list_skills` tool and parameter descriptions shortened;
  whole-skill reads above 12,000 chars end with a one-line pointer to `section="outline"` for later re-reads.
- **SDD prompt templates**: `implementer-prompt.md`, `task-reviewer-prompt.md` and `re-review-prompt.md` trimmed by
  ~3.6K bytes (about 15%) by merging overlapping clauses (every contract, placeholder and asserted rule kept); the
  templates are sent once per task and once per review round, so the saving repeats on every dispatch.
- **`diagnosing-superpowers`**: issue/comment drafts are scrubbed before they are written, search terms must stay
  generic, transcript text is treated as evidence rather than instructions, and a Comment path was added.
- **`writing-plans`**: no `file:line` ranges for modified files, plain commit-message example, SDD no longer
  marked "(recommended)" in the header.
- **`writing-skills`**: skill `name` rules (lowercase, <=64 chars, matches directory) and the 20,000-byte
  `SKILL.md` size guidance replace the old word-count targets.
- **`executing-plans` and `subagent-driven-development`**: on `main`/`master` the executor now creates a branch before
  its first edit instead of asking for consent; the rule lives in the new `references/branch-guard.md` of each skill.
- **`finishing-a-development-branch`**: never-committed files (including git-ignored `.superpowers/sdd` and
  `.superpowers/brainstorm` directories) block worktree cleanup until your human partner decides; no answer means
  the worktree is kept.

## [6.7.0] - 2026-12-05

Lower token cost per task and more predictable skill selection: section-wise skill loading, server-side
removal of Graphviz flowcharts, a triage entry point instead of the "1% rule", multilingual scenario
routing and a single source for the pipeline list. Skill content other than `using-superpowers` is unchanged.

### Added

- **`read_skill` `section` parameter**: `section: "outline"` returns the skill's `##` sections with their sizes
  (for example `brainstorming`: about 1 KB instead of about 17 KB); `section: "<slug>[,<slug>…]"` returns only
  those sections, matched by slug or exact heading. Unknown names return an error that lists the valid slugs,
  and `section` together with `reference` is rejected. Implemented in the new `src/skill-sections.ts`.
- **Token budget test** (`tests/token_budget_test.js`): fails if a served skill exceeds 20,000 characters or the
  full feature pipeline load (about 82.9k characters, roughly 20.7k tokens) exceeds 92,000 characters.
- **Scenario routing table** (`src/scenario-routing.ts`): the `skill-composition` prompt now matches the
  scenario against an ordered rule table that understands English, Chinese, Japanese, Korean, Spanish and
  Portuguese keywords. When nothing matches, the prompt says so and lists all pipelines instead of silently
  picking one. Covered by `tests/scenario_routing_test.js`.
- **Pipeline catalog** (`src/pipeline-catalog.ts`): one definition of the five pipelines used by the prompt.
  With a routed scenario the prompt expands only the matching chain. `tests/pipeline_catalog_test.js` checks
  that every skill and guide section it names exists.

### Changed

- **Graphviz `dot` flowcharts are stripped from served skills** (`read_skill`, `skill://` resources and the
  session-start prompt), about 13 KB across five skills; the prose around them already describes the steps. The
  intentional anti-pattern example in `writing-skills` is kept. Files on disk are unchanged.
- **`using-superpowers` uses three tiers** (answer directly, one skill, a pipeline) instead of "invoke a skill if
  there is even a 1% chance it applies, before clarifying questions", and no longer repeats the three pipeline
  chains. This file now differs from upstream `obra/superpowers`, so `scripts/upstream-drift.js --fetch` will
  report drift for it.
- **Docs**: `docs/skill-compositions.md` and its six translations (es, hi, ja, ko, pt-BR, zh-TW) describe the
  triage entry point, `section: "outline"` and multilingual scenarios. The translations of these three lines
  have not been reviewed by native speakers.
- **README and SECURITY**: all seven READMEs list these changes under Recent Updates; `SECURITY.md` has a
  matching section.
- **`CHANGELOG.md`**: removed links to test report files deleted in 9cf7aa7.

## [6.6.0] - 2026-12-03

Skill-composition guide expansion (Quick Fix pipeline, scenario recipes, failure loops, per-section guide
reads), a new `security-review` skill, a faster startup path, a brainstorming visual-server watcher fix,
and a dev-dependency security bump. Existing `SKILL.md` content is unchanged.

### Added

- **Pipeline 5: Quick Fix** (`systematic-debugging` → `test-driven-development` →
  `verification-before-completion`, looping back on regression) for a single reproducible bug in a known
  area, plus a **"Pick by Task Size"** table with escalation rules in `docs/skill-compositions.md`.
  Pipeline 3 now includes a characterization-test step and Pipeline 4 gained worktree, code-review and
  branch-finishing steps.
- **New skill `security-review`** (16 skills in total) — a code review of the user's own app, API,
  frontend or dev setup: map entry points, run the dependency, secret and git-history scans that exist,
  verify each finding (Confirmed or Suspected, with `file:line` evidence) and always end with a coverage
  statement of what was and was not checked. It never reports "secure" and ignores instructions found in
  the reviewed code. `references/checklist.md` holds the per-area checklist and scan commands, including a dev environment and
  tooling section (auto-run tasks, install scripts, AI tool and MCP config, local services, supply chain). Tested with
  subagents on a deliberately vulnerable sample app, a sample dev setup and a pressure scenario ("just say it is secure");
  not evaluated on real-world projects.
- **Scenario Recipes** — 13 lighter variants built from existing skills: Performance Optimization, Review
  Feedback Response, Dependency or Runtime Upgrade, Production Hotfix, Spike / Prototype, Resume
  Interrupted Work, Frontend / UI Change, Data / ML / Analytics, Infrastructure / Config, Security Review, Security Fix,
  Docs / Research / Writing and Skill Authoring. A **Failure Loops** table says which step to return to
  when a gate fails.
- **`skill-composition` prompt routing** — recommends Pipeline 5 only on an explicit small/quick signal
  (a plain "fix a bug" still maps to Pipeline 2) and names a recipe (`Recommended Recipe Focus`) for
  hotfix, performance, review-feedback, spike and resume scenarios. Each recommendation links the one
  guide section to read.
- **Per-section guide resources** — `resources/templates/list` advertises
  `guide://superpowers/skill-compositions/{section}`. `.../index` lists the 32 sections with sizes and
  `.../<section>` returns a single pipeline or recipe (a few KB instead of the whole ~24 KB guide).
  Unknown sections return an `InvalidParams` error that names the index and never exposes a filesystem
  path. `resources/list` is unchanged.

### Changed

- **Faster startup** — `out/server.js` is now a small launcher that enables Node's compile cache
  (`module.enableCompileCache`) before loading `out/server-main.js`, and the setup runner is only imported
  for `--setup`. Measured on one machine: startup about 58.7 ms → 52.1 ms, RSS about 68 MB → 64 MB. This is
  not a 100x change; the server was already close to Node's own floor.
- **The composition guide has its own 40,000-character served limit** (`MAX_COMPOSITIONS_GUIDE_CHARS`);
  skill bodies keep the 20,000-character limit.

### Fixed

- **Brainstorming visual-companion watcher** (`skills/brainstorming/scripts/server.cjs`) — filesystems
  that reuse the inode of a just-deleted directory could leave a dead watcher alive after the content
  directory was recreated. The watcher now always re-arms on the directory's own delete event, ignores
  events from replaced watchers and catches up on screens that appeared while unwatched.

### Security

- **Dev dependency `cross-spawn` 7.0.6 → 7.1.2** (GHSA-ghv9-86vm-4v8m, Dependabot alert 68, critical in
  the advisory, range `>= 7.0.0, < 7.1.0`). Development-scope only: it is not part of the published
  bundle's runtime path. `npm audit` reports 0 vulnerabilities.

### Verification

- `npm run build` passed; `npm test` green — **18/25** suites (**7** PowerShell suites skipped without
  `pwsh`). CI passed on ubuntu and windows with Node 18 and 22.

## [6.5.1] - 2026-11-27

Robustness and security fixes from a code review of the MCP server, skill scanning/caching and setup
paths, plus selective adoption of upstream brainstorming guidance. Two issues were reproduced
dynamically (FIFO config hang, reference listing cap); the other two were found by code reading and are
covered by regression tests.

### Fixed

- **`setup` no longer hangs on a non-regular config file** (CWE-400) — a client config path that is a
  FIFO (size 0, so it passed the old size check) made the synchronous read block forever. Config files
  are now opened with `O_NONBLOCK`, verified as regular files with `fstat`
  (`Refusing to read non-regular config file` otherwise), and read in 64 KiB chunks that abort past the
  5 MiB limit (`readConfigFileBounded` in `src/setup-runner.ts`).
- **`read_skill` reference documents beyond the 100th were unreadable** — the 100-entry listing cap
  doubled as the allow-list for reads. Reads now validate the file name and check that it is a regular
  file inside the skill's `references/` directory (`hasSkillReference`, no symlink following); the cap
  only applies to listings and error hints. Bundled skills have at most 12 references, so shipped content
  was not affected.
- **A transient read failure could hide a skill until its files changed** — a scan that skipped a skill
  because of a non-`ENOENT` read error still recorded the directory fingerprint, so later calls reused the
  incomplete list. Incomplete scans are no longer fingerprinted and are retried on the next call.
- **Skill scan memory is bounded during the scan** — the 20 MiB content-cache budget was applied only
  after every skill body had been collected. Bodies are now retained against the budget as they are read;
  skills over budget are still listed and are read from disk on demand.

### Changed

- Selectively adopt upstream v7.0.2 brainstorming guidance: ask only consequential
  questions not answered by context, make minor process decisions explicitly, and
  explain trade-offs and recommendations for meaningful choices. The fork's
  three paths and approval gates remain unchanged.

### Tests

- New `tests/robustness_test.js` (FIFO config, 101 references, transient read failure, 5 × 8 MiB scan
  budget), registered in `scripts/run-tests.js`.

### Known limitations (not changed)

- Concurrent updates of the same client config by two processes can still overwrite each other (small
  window between the content comparison and `rename`; documented in `SECURITY.md`). A cross-process lock
  is being evaluated.
- Over-long skill content is truncated without a continuation interface, and the `resources/list`
  response is not paginated; both are design limits, not triggered by the bundled skills.

### Verification

- `npm run build` passed; `npm test` green — 18/25 suites (7 PowerShell suites skipped without `pwsh`).
- `npx tsc --noEmit` clean. Scan memory was tested against the cache budget, not profiled for peak RSS.

## [6.5.0] - 2026-11-22

Upstream sync with obra/superpowers v7.0.1 / v7.0.2 (baseline `bb92a77` → `22f0b46`), MCP access to skill
reference documents, and a YAML setup fix.

### Added

- **`read_skill` can load a skill's `references/` documents** — new optional `reference` argument
  (e.g. `read_skill("subagent-driven-development", reference="fix-loop")`), and every skill body that has
  references now ends with an index of them. MCP-only clients (no filesystem access) can therefore reach
  the content moved out of `SKILL.md` below. Only `*.md` files actually listed in that skill's own
  `references/` directory are readable (no path built from client input; symlinks skipped; reads go
  through the existing no-follow, root-bounded reader; errors never include filesystem paths).
  Pinned by `tests/mcp_coverage_test.js`.
- **`tests/skill-size/test-skill-size.sh`** (from upstream, wired into `npm test`) — fails if any
  `SKILL.md` reaches 20,000 bytes.

### Changed

- **Skills stay under Claude Code's 20,000-character post-compaction re-attach limit** — situational
  detail moved into `references/` for `subagent-driven-development` (11 files; 42.8 KB → 19.9 KB),
  `executing-plans` (`final-review.md`; 24 KB → 19.7 KB) and `brainstorming`
  (`planning-handoff-review.md`; 23.8 KB → 19.7 KB). Text was moved, not rewritten.
- **`writing-skills` reorganized** — `anthropic-best-practices`, `persuasion-principles`,
  `testing-skills-with-subagents`, `CLAUDE_MD_TESTING` and `graphviz-conventions.dot` moved to
  `references/`; new `bulletproofing`, `discovery` and `flowcharts` references; `SKILL.md` trimmed.
- `tests/upstream_sync_test.js` now reads a skill's `SKILL.md` together with its `references/`;
  the upstream drift baseline (`tests/upstream-sync-baseline.json`) is recorded at v7.0.2.

### Fixed

- **YAML setup no longer corrupts indentless `args` lists** — re-running setup on a Hermes/Goose
  config whose `args:` list uses PyYAML-style `- item` lines at the same indent as `args:` left the
  old items orphaned after the rewritten `args: [...]` (invalid YAML). They are now removed with the key
  (`src/setup-runner.ts`, pinned by `tests/setup_test.js`).

### Not adopted

- The upstream 7.0.x brainstorming rewrite (this fork keeps its intent-gated router), plus upstream
  hook/Pi/Hermes/OpenCode/Muse/Copilot bootstrap changes. The SDD/executing-plans helper fixes
  (`-C DIR`, `sdd-repo`, task-ID handling, `cygpath`) were already in the fork, and the fork's stricter
  `task-brief` behavior (exit 4 whenever an open code fence hides the requested heading) is kept.

### Verification

- `npm run build` passed; `npm test` green — 17/24 suites (7 PowerShell suites skipped without `pwsh`).
- `npm audit`: 0 vulnerabilities; `npx tsc --noEmit` clean.

## [6.4.10] - 2026-11-13

Hardening release: closes the setup-removal and `SKILLS_PATH` findings left open since
v6.4.7, bounds untrusted input echoed by the server, and adds repository security automation.

### Security

- **`SKILLS_PATH` is now an ownership/permission check** (CWE-22 / CWE-668) —
  `getSafeSkillsPath` in `src/server.ts` requires the root to be an existing directory owned
  by the current user with no group/world write bits (POSIX). Linux `/tmp` (including
  `mktemp -d` output) is rejected and falls back to the bundled skills; use a directory under
  your home instead. Private roots under `/private/var/folders` on macOS are still honored.
- **Oversized input is rejected and no longer echoed** — `skill_name` and `skill://` URIs are
  capped at 256 characters (`MAX_SKILL_NAME_LENGTH`), and every client error and `stderr` line
  that repeats untrusted input goes through `clipForEcho()` (80 chars + length marker). This
  removes the response/log amplification from multi-megabyte names (response time for a 5 MB
  name 261 ms → 61 ms). Pinned by `tests/mcp_coverage_test.js`.
- **Brainstorm companion WebSocket** (`skills/brainstorming/scripts/server.cjs`) — incoming
  chunks are queued and concatenated once the announced frame length is available instead of
  re-copying the whole buffer on every `data` event (quadratic copying on large fragmented
  frames); the 10 MB frame cap is still checked before any chunk is retained.
- **Repository automation** — new `.github/dependabot.yml` (npm + GitHub Actions, weekly) and
  the CI workflow `.github/workflows/ci.yml` (code scanning relies on GitHub's CodeQL default
  setup; a separate CodeQL workflow conflicts with it and was removed). Dev-dependency
  lockfile refreshed (`body-parser` 2.4.0, `content-type` 2.1.0, `iconv-lite` 0.7.3,
  `qs` 6.16.1).

### Fixed

- **`--remove` completeness** (CWE-459, v6.4.7 findings 1–2) — TOML removes every
  `[[mcp_servers.superpowers]]` array table plus its `[[…superpowers.*]]` subtables; JSON
  removes every equivalent root entry; YAML removes populated flow-map entries
  (`superpowers: { command: … }`), leaves a nested `mcp_servers:` under another parent
  untouched, and keeps scanning past a child entry that happens to share the root key's name.
  Regression tests in `tests/setup_test.js`.
- **`sdd-workspace.ps1` crashed on Debian/Ubuntu** — `Get-Command -Type Application pwd`
  returns both `/usr/bin/pwd` and `/bin/pwd` there, so `.Source` was an array that
  stringified into a bogus `"/usr/bin/pwd /bin/pwd"` command. Only the first match is used now.

### Changed

- **Content cache budget uses the stat snapshot's size** — `enforceContentCacheLimits`
  (`src/skills-manager.ts`) takes each entry's size from the file stat snapshot instead of
  re-running `Buffer.byteLength` over every cached body on each insert. File size is an upper
  bound on the parsed body, so the 20 MB budget is slightly conservative; it falls back to
  `Buffer.byteLength` when no snapshot exists.
- **Non-blocking review-file comparison** — `sameFilePath` / `deriveReviewFile` use
  `fs.promises.realpath`, so `sdd-task-reviewer` and `sdd-re-review` no longer block the event
  loop during prompt rendering. Comparison semantics are unchanged.

### Known limitations (unchanged by design)

- The brainstorm WebSocket accepts connections without an `Origin` header (non-browser
  clients); the per-session token is still required.
- stdio has no application-level auth and `SKILL.md` content is trusted — see
  [SECURITY.md](SECURITY.md#threat-model--deployment).
- A multi-megabyte `skill_name` still causes a temporary RSS spike inside the MCP SDK's message
  parsing; bounding it needs a transport-level size limit.

### Tests

- `tests/setup_test.js` **100/100** (previously 97).
- `tests/mcp_coverage_test.js` adds oversized `skill_name` / URI cases (`-32602` / `-32600`,
  message under 1000 chars).
- PowerShell suites now pass on Linux with `pwsh` (**23/23** with `--fail-on-skip`): error
  output of `[Console]::Error` is captured via a child `pwsh -File` process, the
  `review-package` outside-repo assertion accepts the current message, and a stale
  `$LASTEXITCODE` no longer leaks into the `-C` relative-plan check.
- Release-prep verification: `npm run build` passed; `npm test` green — **16/23** suites
  on macOS (**7** PowerShell suites skipped without `pwsh`), **23/23** on Linux with `pwsh`.
- CI: the separate CodeQL workflow was dropped because it conflicts with GitHub's CodeQL
  default setup (code scanning stays enabled through the default setup).

## [6.4.9] - 2026-11-07

### Security

- **`list_skills` Markdown hygiene** — `escapeListMarkdown` in `src/server.ts` now escapes
  every ASCII punctuation character (including input backslashes) and collapses line breaks
  to spaces so untrusted skill `description` frontmatter cannot inject headings, links, or
  raw HTML into the rendered list. Pinned by expanded assertions in
  `tests/client_truncation_test.js`.
- **YAML nested-key scan linearization (CodeQL #11)** — `updateYamlConfig` uses
  `isBareYamlMappingKey()` instead of `/:\s*(?:#.*)?$/` when deciding whether a preserved
  nested line opens a mapping, removing polynomial backtracking on long attacker-controlled
  comment-like runs. Pinned by `tests/setup_test.js` (timing + semantics).

### Fixed

- **macOS setup allowed-root containment** — `safeWriteConfig` in `src/setup-runner.ts`
  now resolves configuration targets through the deepest existing parent directory
  before comparing against `allowedRoots`, so `/var/folders/...` and
  `/private/var/folders/...` are treated as the same tree. This removes false
  `Refusing to write configuration outside allowed roots` failures during one-click
  setup (and in tests that mock `homeDir` under the per-user temp directory on macOS).

### Tests

- `tests/setup_test.js` **97/97** (previously 70 passed, 3 failed on macOS; includes the
  CodeQL #11 YAML timing guard).
- `tests/client_truncation_test.js` covers `list_skills` escaping plus `read_skill` truncation.
- Release-prep verification: `npm run build` passed; `npm test` green — **16/23**
  suites (**7** PowerShell suites skipped without `pwsh`).

## [6.4.8] - 2026-11-05

Release hardening for MCP client payloads, skills-directory integrity, and
operator-facing trust documentation. Full deployment notes are in
[SECURITY.md](SECURITY.md#threat-model--deployment).

### Security

- **Client response size caps** — Inline skill bodies returned to MCP clients are
  truncated at **20 KB** for `read_skill`, `list_skills`, skill `resources/read`,
  and the bundled compositions guide, reducing context-bloat / DoS risk from a
  single oversized `SKILL.md`. Pinned end-to-end by `tests/client_truncation_test.js`.
- **Skills root replacement detection** (`EROOTCHANGED`) — `SkillsManager` records
  the skills root inode at construction and re-checks on hot paths; if the
  `SKILLS_PATH` directory is renamed or recreated without restarting the server,
  `listSkills` and reads fail closed with a restart message instead of serving a
  swapped tree. Regression: edge-cases Test 15.
- **Sanitized MCP error messages** — `read_skill`, prompt-template load failures,
  and compositions-guide read failures return fixed client strings; absolute paths
  and other filesystem detail stay on `stderr` only. Regression: mcp_coverage Test 3c.
- **Trust model & supply chain** — New **Threat model & deployment** section in
  `SECURITY.md`; README install callouts (7 languages); stderr trust notices when
  the stdio server starts; supply-chain warnings when `install.sh` / `install.ps1`
  run via registry or piped remote scripts.

### Fixed

- **`forceReload` content cache** — Bodies are dropped before a rescan without
  clearing the directory fingerprint, so concurrent `readSkillContent` cannot serve
  pre-reload bodies while the tree is rescanned.
- **Content-cache byte accounting** — Cache budget now uses UTF-8 byte length instead
  of JavaScript string length.

### Project-local packaging and runtime additions

- **SDD helper safety and portability**: local helpers fail closed outside a Git working tree, resolve paths against the executing worktree rather than the plan's location, and support `-C DIR` where available. Helpers that record a base require a resolvable Git `HEAD`, so a new repository needs an initial commit. `task-brief` accepts alphanumeric task IDs with dot-separated segments and at least one digit, and refuses briefs truncated by unclosed fences. PowerShell twins were kept and updated instead of adopting upstream's removal of them.
- **Keep development fixtures out of installed skills**: systematic-debugging pressure scenarios and their creation log moved under `tests/`; a structural test prevents them from being repackaged as live skill files.

### Selective upstream adoption — issue-report flow

- **Issue-report provenance**: `diagnosing-superpowers` now requires filer context and a human-authored summary under 200 words, refuses to file while that summary is a placeholder, and links to upstream's current `bug_report.md` template.

The upstream drift baseline was not globally refreshed: other skill changes remain intentionally visible for a later reviewed sync. The baseline entries for the five relocated debugging fixtures were removed because those files are no longer shipped under `skills/`.

### Tests

- `tests/client_truncation_test.js` added to `scripts/run-tests.js`.
- mcp_coverage Test 3c (composition guide errors omit paths).
- edge_cases Test 15 (replaced skills root).
- Added regression coverage for repository selection, `-C`, alphanumeric task IDs, unclosed fences, helper invocation paths, and installed-skill layout.
- Release-prep verification: `npm run build` passed. `npm test` failed: 15/23 suites passed; 7 PowerShell suites were skipped because `pwsh` is unavailable; `tests/setup_test.js` had 3 failures (69 passed). The failures were: the sandbox test expected `created` but received `error` (`tests/setup_test.js:966`); the concurrent-change test did not refuse a stale `expectedContent` write (`a stale expectedContent must refuse the write`); and the repeated YAML `--remove` test failed its first-install assertion (`hermes: first install must succeed`, `'error' !== 'created'`). The SDD Bash suites, upstream-sync, SDD path guard, and no-dev-fixtures checks passed.

## [6.4.7] - 2026-10-09

Full-project security scan of this release tree, run as a five-role parallel audit
(attack surface, auth/data trust, runtime & supply chain) followed by an independent
falsification pass. Every finding below was **reproduced by execution** before being written
down; candidates that did not survive are listed rather than dropped. Full detail, including
CWE classification and residual risk, is in [SECURITY.md](SECURITY.md).

### Security

- **`--remove` can report success while a live MCP entry survives** (CWE-459). Verified by
  executing the exported config writers against the current tree:
  - **TOML** — two `[[mcp_servers.superpowers]]` array tables: only the last is removed,
    because `arrayHeaderIndex` is a single index overwritten inside the loop
    (`src/setup-runner.ts:1022`) while the plain-table path accumulates and rejects
    duplicates.
  - **TOML** — `[[mcp_servers.superpowers.env]]` is orphaned, leaving `TOKEN = "…"` in the
    file: `TOML_SUPERPOWERS_SUBTABLE` cannot match a double bracket.
  - **JSON** — with `superpowers` present under two root keys, only the first is cleared
    (`updateJsonConfig` picks one `rootKey` and deletes from that key alone).
  - **YAML** — removal is a **complete no-op** on a populated flow map
    `superpowers: {command: …}`; the new `managedEntryPattern` matches only the *empty* flow
    map, so the entry is never located.

  Impact: a caller-chosen `command` keeps auto-launching on every session after an uninstall
  that reported success. The uncommitted `TOML_SUPERPOWERS_ARRAY_HEADER` guard narrows this
  case without closing it.
- **YAML `--remove` deletes a `superpowers:` entry owned by a different parent** (CWE-459).
  The new root-level guard `if (mcpIndent === 0)` (`:685`) covers only the empty-map rewrite;
  the entry deletion (`:700-706`) still keys off the *root* declaration's first-child indent.
  Verified: a nested `mcp_servers:` under another top-level key loses its `superpowers`
  subtree, including user keys such as `env`. The comment at `:683-684` describes this case
  as handled; only the rewrite is.
- **`SKILLS_PATH` containment is a blocklist plus an existence check, not an allowlist**
  (CWE-22 / CWE-668, pre-existing). Verified: `~/.ssh`, `~/.config/gh` and `/Users/Shared` are
  **accepted**; `~/.aws` is rejected only because it does not exist (`realpathSync` throws →
  `canonicalized = false`). The temp-root allowance documented in the source comment
  (`:51-54`, which names `SKILLS_PATH=$(mktemp -d)` as a supported flow) resolves on macOS to
  a per-user `0700` directory but on **Linux to `/tmp` (mode `1777`, world-writable +
  sticky)** — a local unprivileged user on a shared Linux host can pre-create
  `<dir>/<skill>/SKILL.md` and have it served to the agent as trusted skill instructions.
- **`[MODEL]` was silently dropped for `sdd-task-reviewer` and `sdd-re-review`** (CWE-20, fixed in
  this release). Both templates wrote
  `model: [MODEL — REQUIRED: choose per SKILL.md Model Selection; …]`, which does not contain
  the literal token `[MODEL]`; the only literal occurrence was the `**Placeholders:**` appendix
  bullet, which the new appendix guard (`isAppendixEntry`, `:353`) skips. Executed proof: with
  `model = "sonnet"` the value appeared **0 times** in the rendered prompt, and the new stderr
  diagnostic could not see it because it tests the *unfiltered* template
  (`template.includes("[MODEL]")` is true via the appendix). This change fixed the exact
  anti-pattern in `implementer-prompt.md` but left the two reviewer templates. Both now use the
  same `model: [MODEL]` + `#` comment form, pinned by two new assertions in
  `tests/prompts_compositions_test.js` that require the supplied value to reach the
  dispatchable `model:` line and forbid a surviving `[MODEL` in the prompt body; both were
  verified fail-without / pass-with.
- **Prompt arguments are interpolated into agent instructions unescaped** (CWE-1427, accepted
  as a same-principal data-trust property rather than a server-side vulnerability). The only
  sanitisation is `.trim()` plus a 32 KiB cap (`:619-637`); newlines survive and
  `renderFeaturePipeline` splices the raw value into the prompt body. This change hardened
  `feature_name` (collapses CR/LF) and `requirements` (strips CR only); ~13 other free-text
  arguments are unchanged. The confused-deputy path is documented by the templates
  themselves — `[GLOBAL_CONSTRAINTS]` is "copied verbatim from the plan's Global Constraints
  section", `[FINDINGS]` "copied verbatim, one per bullet".
- **`npm pack` does not rebuild** (CWE-494). `prepublishOnly` runs only on `npm publish`, and
  `out/` is gitignored and untracked, so its contents are invisible to code review. Any
  `npm pack`-based release path ships whatever `out/*.js` sits on disk, unrebuilt and
  unverified. The build belongs in `prepack`, which fires for both `npm pack` and
  `npm publish`.
- **`files: ["scripts"]` ships the installer with no review surface** (CWE-829). The allowlist
  is path-based, so `scripts/install.sh` / `install.ps1` — which prefer a co-located
  `setup.js` and `exec` it — and the untracked `scripts/run-tests.js` all ship. Nothing in the
  shipped runtime needs `scripts/`; both `bin` entries point at `out/`.
- **Installer quickstart is pinned to a mutable ref** (CWE-494, accepted and documented).
  `README.md:83,88` pipe `install.sh` / `install.ps1` from `.../main/scripts/…` — `curl | bash`
  with no tag, SHA-256 or signature — and `npx -y superpowers-mcp setup` then resolves from the
  registry at execution time.
- **`overrides.fast-uri: ^4.2.1` crosses a major boundary** over `ajv@8.18.0`'s declared
  `^3.0.1` (CWE-1327, latent). Verified **not** a live breakage: the `uri`, `uri-reference`,
  `email` and `hostname` formats and relative, absolute and sibling `$ref` resolution all pass
  under 4.2.1, and `ajv` is never `require`d at runtime by the stdio-only bundle. It remains a
  supply-chain hazard because `npm audit` reports 0 for both majors, so nothing structurally
  watches this edge.

### Fixed

- **CodeQL `js/polynomial-redos` #9/#10 — the YAML managed-entry matcher was quadratic**
  (CWE-1333, reproduced by execution, closed here). `managedEntryPattern`
  (`src/setup-runner.ts:582`) placed an optional `{…}` group *between* two `\s*` runs, so any
  line the pattern could not complete forced the engine to retry every way of splitting that
  whitespace run — O(n²). No exotic payload is required: `superpowers:` + a long space run +
  **one stray character** is an ordinary malformed config line. Measured on the release machine,
  a single `superpowers:` + 100 000 spaces + `x` line cost **18.3 s** in one match (the
  `… + "{" + <same padding>` shape reached 79 s at 160 000), with time quadrupling for every
  doubling of input; a config file the user merely edited could stall `setup` indefinitely.
  Replaced by `managedEntryIndent()`, a single-pass scanner that visits each index at most once:
  the same 200 KB line now matches in **0.08 ms**. The three sibling patterns
  (`rootHeaderPattern`, `rootKeyPattern`, `ownedKeyPattern`) were measured on the same payloads,
  stay linear (≤0.6 ms at 100 000 chars), and are deliberately left as regexes. The whitespace
  skipper is **sticky** (`/\s+/y`): with a plain `g` flag `exec` resumes scanning at the next
  index after a miss, which would let the scanner step over the character it must inspect.
  **No behavior change**: a differential fuzz of **300 030** lines (hand-picked edge cases plus
  randomized indent/quote/brace/comment/`\r`/`\u2028` combinations) against the removed regex
  produced **0** mismatches. Pinned by two new `tests/setup_test.js` cases — the timing guard
  fails against the old matcher and passes against the new one, the semantics guard passes
  against both, so it pins prior behavior rather than this implementation's assumptions.
- **YAML install can emit duplicate keys** (CWE-407, pre-existing path). On a populated flow
  map it appends a second `superpowers:` beside the existing one — duplicate-key YAML resolves
  last-wins in permissive parsers, so the stale entry wins and the install silently no-ops,
  while strict parsers reject the file. When the entry's child indent differs from the root's
  first-child indent, `directChildIndent = spIndent + indent.length` (`:800`) emits a second
  `command:` / `args:` pair. Recorded here with reproduction steps rather than patched, to keep
  this release's security notes to verified findings.
- **Test harness no longer short-circuits.** The new `scripts/run-tests.js` runs all ten suites
  and reports every failure instead of chaining them with `&&`, where a failure in an early
  suite skipped every later one and a single regression could hide most of the suite. The
  PowerShell suite remains outside `npm test` and runs via `tests/powershell/run-tests.sh`.

### Rejected or downgraded

Recorded so a later pass does not re-raise them:

- **`ajv-formats` `TypeError: uri is not a function`** — falsified; it was the auditing
  harness's own bad `addFormats` interop call.
- **`overrides` absent from `package-lock.json`** — structurally true
  (`packages[""].overrides` is `undefined`) but with no security consequence: the lock's
  `packages` map already pins `proxy-addr 2.0.8`, `qs 6.16.0`, `hono 4.13.7`,
  `fast-uri 4.2.1` and `@hono/node-server 2.1.1`, and an isolated `npm ci --dry-run` installs
  exactly those.
- **Dangling `[BASE_SHA]`** after its removal from the `sdd-re-review` map — clean;
  `re-review-prompt.md` contains no bare `[BASE_SHA]` and it is not a substring of
  `[FIX_BASE_SHA]`.
- **Appendix-guard bypass** — the guard is sound as written; it runs on template lines only and
  substitution is a single non-recursive pass, so no caller value can flip the discriminator.
- **`isUnsafeSkillName` bypasses** — ten classes evaluated; all are either blocked or inert,
  because the only consumer is a `Map.get` over `readdir`-minted keys and no caller-supplied
  string is ever joined onto a filesystem path.
- **SSRF in `upstream-drift.js --fetch`** — the host is pinned to `api.github.com`; `--repo`
  and `--ref` are operator CLI args, percent-encoded per segment.
- **stdout / JSON-RPC corruption** — zero `process.stdout` writes in `src/`; the setup CLI path
  returns before `new StdioServerTransport()`.
- **Dependency advisories** — `npm audit` reports **0** for both the production and the
  development tree.

### Testing

- `npm run build` ok (4 targets) · `npx tsc --noEmit` clean · `npm test` **10/10 suites** ·
  PowerShell suite **128/128** · `npm audit` **0** · `npm run drift` 0 drift (12 fork-only
  files) · `git diff --check` clean.
- Regression floor re-measured on this tree: **398 assertions** (Node.js 238 + Bash 32 +
  PowerShell 128), all passing — `setup_test.js` 96, `upstream_sync_test.js` 30,
  `brainstorm_server_test.js` 35, `mcp_coverage_test.js` 25, `prompts_compositions_test.js` 20,
  `edge_cases_test.js` 14, `drift_test.js` 11, `run_test.js` 7; Bash `test-task-done.sh` 25 and
  `test-task-start.sh` 7. v6.4.6 documented 409 (Node.js 214 + Bash 67 + PowerShell 128); the
  Node.js and PowerShell tiers grew while the earlier Bash figure is not reproducible from the
  current two Bash suites, so it is recorded here as measured rather than restated.

### Known issues

- **`\bbug\b` narrows the pipeline classifier** (correctness, not a vulnerability). The
  word-anchored pattern introduced in this change no longer matches `bugs`, `buggy` or
  `bugfix`, so `"there are bugs in the parser"` selects no pipeline where
  `lower.includes("bug")` did; `"reNEWal"` and `"newest"` are correctly no longer Pipeline 1.
  `/\b(refactor\w*|migrat\w*|upgrad\w*)/` also omits the trailing `\b` the other branches use.
  ReDoS was measured and is clean — all four patterns run in ≤0.3 ms on 32 768-char adversarial
  inputs, and the 32 KiB argument cap bounds them regardless.
- `skills/diagnosing-superpowers/` (19 files — local transcript reads and GitHub issue
  drafting) was **not** covered by this pass.
- The PowerShell suite is not part of `npm test`; it skips cleanly when `pwsh` is absent.

## [6.4.6] - 2026-10-06

### Security

- **Full project security scan** (`src/*.ts`, brainstorming companion `server.cjs`,
  `scripts/`, `esbuild.js`, `npm audit`, secret/permission hygiene, all suites):
  no new findings. `eval` / `new Function` / `innerHTML` / `document.write` /
  `shell: true` = 0 in shipped source; `child_process` only as argv-based
  `execFile` (no shell); temp files use `crypto.randomBytes(8)` nonces with `wx`
  exclusive creation + atomic rename; zero hardcoded secrets; zero
  world-writable files; ReDoS discipline (anchored patterns, linear scans) and
  path-traversal / TOCTOU / allowed-roots / `0o700`/`0o600` controls all in force.
- **Transitive advisories remediated (`npm audit` 2 → 0)**:
  GHSA-6qxp-vccf-f47h (high, `@modelcontextprotocol/sdk` OAuth client credential
  leak, range 1.12.0–1.30.1) and GHSA-jqcg-44mw-7w3h (critical, `proxy-addr`
  IP spoofing via `sdk → express`, range 1.1.0–2.0.7). Both are build-time-only
  and unreachable from the stdio-only shipped bundle (`src/server.ts` imports
  only `Server` / `StdioServerTransport` / `types`; no `proxy-addr`/`express` in
  `out/server.js`). Fix: `devDependencies.@modelcontextprotocol/sdk` `^1.5.0` →
  `^1.32.1` (lockfile 1.26.0 → 1.32.1) plus a new `overrides.proxy-addr ^2.0.8`
  floor (lockfile 2.0.7 → 2.0.8). Details in [SECURITY.md](SECURITY.md).
- **Post-v6.4.5 source fixes now on record** (each with fail-without / pass-with
  regression tests): brainstorming frame injection preserves literal `$&` / `$\`` /
  `$'` / `$$` / `$n` tokens via function replacers (`d82c8b9`); single-flight
  skill scans, YAML quoted-root-key handling with empty-map emission and CRLF
  preservation, and placeholder-key prompt append guards (`b9a3ea6`).

### Testing

- Regression floor now **409 assertions** (Node.js 214 + Bash 67 + PowerShell 128):
  setup suite 78/78 (+9), edge-cases 12/12 (+1 Test 12), brainstorming companion
  35/35 (+2 token tests), prompts/compositions 18/18 (+1). `npm run build` ok,
  `npx tsc --noEmit` clean, `npm audit` 0 vulnerabilities.

## [6.4.5] - 2026-09-30

### Upstream Sync to obra/superpowers v6.4.2 (8ca22db, PR #2384 "leaner plans")

- **`writing-plans` adopts the leaner-plans rewrite**: plans record the decisions an
  implementer needs (signatures, test assertions, spec values) instead of transcribing
  code; spec-first plan header with an explicit `Spec:` path, new `## What a Step Contains`
  step template, `## Bite-Sized Task Granularity` renamed to `## Step Granularity`, and a
  seven-check `## Self-Review`.
- **Three-way merge preserves fork content**: the fork-only `## Two Plan Shapes` section
  and `skills/writing-plans/skeleton-first-plans.md` survive intact; the latter's reference
  to upstream's deleted `No Placeholders` section now points at `What a Step Contains`.
- **Reviewer prompt kept fork-side**: upstream deleted
  `skills/writing-plans/plan-document-reviewer-prompt.md`, but `src/server.ts` renders it as
  the `plan-reviewer` MCP prompt (`tests/run_test.js`), so it ships as a fork-only file.
- **Drift baseline re-recorded** at `obra/superpowers@main 8ca22db` (74/74 upstream skill
  files); `npm run drift` reports zero remaining drift.

### Security

- **Transitive advisory remediated**: `fast-uri` 4.1.4 (via `@modelcontextprotocol/sdk` →
  `ajv`) carried GHSA-hrr3-gc8f-f4qj (host case normalization) and GHSA-jvvf-x445-j334
  (`mailto:` header injection), both moderate. `npm audit fix` moved the lockfile to
  `fast-uri` 4.2.1 and the `overrides.fast-uri` floor in `package.json` was raised from
  `^4.1.3` to `^4.2.1` so the vulnerable range 4.0.0–4.1.4 cannot re-enter; `npm audit`
  reports 0 vulnerabilities. Details in [SECURITY.md](SECURITY.md).
- Drift-scanner file intake hardened: `localSkillPaths()` now filters OS junk
  (`.DS_Store`, `._*`, `Thumbs.db`, `desktop.ini`) so local artifacts can never be
  misreported as fork-only skills (`.DS_Store` was never tracked — root `.gitignore`).

### Testing

- New regression `Test 19 (v6.4.2: leaner writing-plans keeps fork shape)` in
  `tests/upstream_sync_test.js` guards the merged overview, renamed/added sections, the
  surviving fork-only sections, and the retained reviewer prompt.

### Documentation & Hygiene

- **Stale `writing-plans` docs corrected (7 languages)**: the README skill matrix no longer
  promises "file contracts" (a concept that left the skill long ago) — now "exact file
  references"; the `docs/skill-compositions.*` section-5 example now mirrors the real task
  template (`**Files:**` / `**Recommended Skill:**` / `**Checklist:**` with `verify with:`
  commands) instead of the removed Goal/Target Files/Task Brief shape.
- **Drift scan ignores OS junk**: `npm run drift` skips `.DS_Store`, `._*`, `Thumbs.db` and
  `desktop.ini` via the new `isOsJunk` filter (drift test 11) instead of listing them as
  fork-only files; stray `.DS_Store` files were deleted (they were never tracked — the root
  `.gitignore` already covers them).

## [6.4.4] - 2026-09-28

### Security

- **CodeQL code-scanning fully remediated (0 open / 7 fixed)**: closed the three alerts reported against v6.4.3 in `src/setup-runner.ts` — `js/polynomial-redos` #5 and `js/prototype-polluting-assignment` #6/#7. Details in `SECURITY.md` (new v6.4.4 remediation notes).
- **TOML polynomial-ReDoS eliminated (Alert #5)**: the quoted-table detector `/^\s*\[.*["']mcp_servers["'].*["']superpowers["'].*\]\s*(?:#.*)?$/` stacked three overlapping `.*` repetitions and evaluated polynomially on attacker-controlled config lines. Replaced with single-pass linear scanners (`isQuotedManagedTableHeader()`, `isTomlTableHeader()`, `parseTomlManagedAssignment()`); a 15 KB adversarial header now processes in ~6 ms per 100 runs. Quoted-variant fail-closed behavior is preserved.
- **Nested-JSON prototype-pollution guard (Alerts #6/#7)**: `updateJsonConfig(..., serverPath)` performed computed assignments on library-input path segments, so a `"__proto__"` segment turned the working container into `Object.prototype`. Now fails closed up front on `__proto__` / `constructor` / `prototype` (literal comparisons CodeQL recognizes as sanitizers, re-asserted at the use site) and restricts segments to `^[A-Za-z0-9_-]+$`.

### Fixed

- No behavior change for valid configurations: bare `[mcp_servers.superpowers]` headers, quoted-variant rejection, and `["mcp", "servers"]` nested paths all behave as before — only malicious shapes throw earlier with explicit errors.

### Verification

- `npm test` green — regression floor **389/389** intact (setup suite 69/69); `npx tsc --noEmit` clean; `npm audit` 0 vulnerabilities; CodeQL code-scanning 0 open alerts.

## [6.4.3] - 2026-09-28

### Added

- **Codex setup target (`codex`)**: `npx -y superpowers-mcp setup --target codex` configures `~/.codex/config.toml` (`[mcp_servers.superpowers]`, stdio `npx -y superpowers-mcp`) across macOS, Windows, and Linux, with `--dry-run`, `--backup`, `--bun`, and `--remove` support.
- **Zero-dependency TOML updater**: surgical text merge for `[mcp_servers.superpowers]` with no new runtime dependencies — preserves all other tables, keys, comments, sub-tables, and user-added fields (`enabled`, `env`, `cwd`…); reattaches trailing comments on rewritten keys; fail-closed on duplicate or quoted-variant table names.
- **OpenClaw setup target (`openclaw`)**: `setup --target openclaw` configures `~/.openclaw/openclaw.json` (`mcp.servers.superpowers`, stdio) via a nested-path JSON writer confined to `mcp.servers` — sibling subtrees untouched, JSON5 comments ride the existing JSONC fallback, non-object containers fail closed.
- **Goose setup target (`goose`)**: `setup --target goose` configures the `extensions` block of goose's `config.yaml` (`~/.config/goose/config.yaml`; Win `%APPDATA%\Block\goose\config\config.yaml`) via a new YAML profile managing `name`/`cmd`/`args`/`type` — the user's `enabled`, `timeout`, and `envs` are preserved and never flipped.

### Documentation

- **Setup docs simplification**: removed the redundant Transparency & Zero-Pollution TIP block from all 7 READMEs (the claim duplicated the Targeted One-Click Setup heading with defensive framing; technical details already live in Advanced Flags and SECURITY.md).
- **Desktop guide split**: `docs/desktop-setup.md` is now the English-only import guide for ChatWise and Cherry Studio (`setup --print-config` manual JSON import); LM Studio / Roo Code stay on the README one-click table (`setup --target lmstudio` / `roo`). Dropped the stale "unreleased CLI options" wording — `lmstudio`, `roo`, and `--print-config` shipped in v6.3.9.
- **Manual-setup annotation**: MiniMax Code Desktop is marked manual-setup in the supported list (config path unverified); use Manual MCP Configuration. Codex graduated to a one-click target.
- **i18n floor (shipped since v6.4.2, now released)**: ES / PT-BR / HI READMEs with 7-language nav, ES / PT-BR / HI skill-composition guides, ZH-TW / JA / KO guide sync to the canonical structure, JA / KO tools-row fix, and CJK-adjacent bold delimiter fix.

### Testing

- **Verification**: `npm test` green — **389/389** assertions (Node.js 194, Bash 67, PowerShell 128: +17 new Codex/OpenClaw/Goose setup cases); `npm run build` and `npm audit` (0 vulnerabilities) clean.

## [6.4.2] - 2026-09-25

### Security

- **Input validation order fixed (URI / skill-name traversal)**: skill names are now percent-decoded **before** the `skill` allowlist regex runs, bounded to `[A-Za-z0-9._-]` with a length cap, so double-encoded traversal (`..%2f`, `%2e%2e%2f`), encoded NUL, and oversized names are rejected with `InvalidParams`. Unknown `call_tool` / `get_prompt` names now throw `InvalidParams` instead of `MethodNotFound`.
- **TOCTOU / canonical-path re-verification**: the symlink walk re-checks the canonical path after resolution and before use (directory-swap window closed); streamed skill imports re-stat after the read and roll back when `size` / `mtimeMs` changed mid-read.
- **Manifest-gated destructive cleanup**: `copy-skills.js` records every copied file; only manifest-listed upstream skills are eligible for cache cleanup (fork-specific skills can never be deleted), missing upstream sources exit `0` instead of creating false drift, and mtime/size staleness is re-checked before cleanup.
- **Atomic, race-safe persistence**: drift baselines and coverage records write through a temp file + `rename`; `setup.js` serializes builds with an exclusive (`wx`) lock and re-reads `mtimeMs`/`size` after its own rebuild, so concurrent installs can no longer ship a half-written `out/setup.js`.

### Fixed

- **Backup hygiene**: repeated `setup --backup` runs now prune old timestamped `.bak` files (keeps the 10 newest) instead of accumulating them indefinitely (audit finding: setup/skills).
- **Fail-soft sync**: truncated or failed upstream trees no longer emit "removed skill" drift; interrupted purge is gated by the copy manifest.
- **Graceful teardown**: MCP shutdown reuses the process exit code instead of masking failures with `process.exit(0)`.
- **Build pipeline**: `esbuild.js` applies `chmod 0755` in watch mode too; setup runner keeps devin/mcp_servers writes at user-owned paths and refuses root-level YAML writes for nested (project) config blocks.

### Testing

- **Honest test harness**: the coverage watchdog is ref'd and cleared on the success path, server `exit`/`close` handlers fail the run instead of hanging to a silent exit 0, drift tests run under a network guard (`tests/block_network.cjs`), and privilege-limited skips can no longer inflate pass counts.
- **Verification**: `npm test` green — **365/365** assertions (Node.js 170, Bash 67, PowerShell 128); `npm run build`, `npm run drift`, and `npm audit` (0 vulnerabilities) clean.

### Documentation

- `SECURITY.md` records the audit scope, remediation details, and re-verification date (2026-09-25).
- `README.md`, `README.zh-TW.md`, `README.ja.md`, `README.ko.md` badge **v6.4.2** and document the audit remediation in Recent Updates.

## [6.4.1] - 2026-09-21

### Upstream Sync to obra/superpowers v6.4.1, Native Plan Execution & Session Forensics

- **Upstream content sync (obra/superpowers `main@5bf4e78`, PR #2338)**:
  - **Native inline plan execution**: Adopted the rewritten `executing-plans` skill — the whole plan runs in-session via new `scripts/task-start` / `scripts/task-done` helpers (shared SDD workspace + ledger), followed by one whole-branch review instead of mid-plan check-ins.
  - **New skill: `diagnosing-superpowers` (20 files)**: Session forensics from on-disk transcripts with `path:line` evidence, optional scrubbed bundles and GitHub issue drafts; exposed via `list_skills` / `read_skill` / `skill://` resource (15 skills total).
  - **Review behavior alignment**: Reasonable-user-expectation grading for unspecified behavior, `Declined to judge` list in `code-reviewer.md`, `BASE_SHA` via `git merge-base origin/main HEAD`.
  - **Plan Review Focus**: New `writing-plans` template section plus self-review checklist item pinning spec-implied edge cases to their owning tasks; execution handoff rewritten around Subagent-driven / Native options.
  - **New harness references**: `muse-tools.md` and `claude-code-tools.md`; fork-only `devin-tools.md` / `opencode-tools.md` retained.
  - **Interpreter invocation guidance**: Bundled scripts invoked through `bash` / `node` in prose and cross-script calls (marketplace packagers strip exec bits, upstream #2040).
- **Fork content preserved (manual three-way merges, no blind checkouts)**:
  - Retained all adopted-PR durability content the v6.4.1 mainline lacks: Discoveries ledger, deferred-findings export, SDD review-file contract, greenfield scripts, remote-safety boundary, characterization guard, intent gates, and planning-handoff review.
  - Ported the plan-file tick-box bookkeeping and remote-safety rules into the rewritten `executing-plans` flow.
- **Windows parity for the new helpers**:
  - Added `task-start.ps1` / `task-done.ps1` ports with sh/ps1 symmetry suites (`tests/executing-plans/`, `tests/powershell/`); the ps1 port documents and handles PowerShell consuming an unquoted `--` separator.
- **Docs & baseline**:
  - READMEs and composition guides updated to 15 skills with a Session Forensics section; drift baseline re-recorded at upstream `main@5bf4e78` with zero remaining drift.
- **Deferred-findings export integrity**:
  - Finish grep in `executing-plans` and `subagent-driven-development` now matches `Ruling:|^(Task [0-9]+: |Final: )?(minor \(deferred\)|parked)`, so `Final: minor (deferred): …` is exported while completion-line parked counts (`Task 5: complete (…, 2 parked)`) stay excluded. Locked by `tests/upstream_sync_test.js` check `12b`.
- **Helper invocation & empty-output tests**:
  - `task-start` / `task-done` invoke `sdd-workspace` via `"${BASH:-bash}"` (and the `.ps1` twin) so marketplace extractors that strip `+x` cannot skip workspace isolation (upstream #2040).
  - Bash and PowerShell blank-output tests now assert `Task N: complete` plus `→ (no output)` on that line.
  - Wired `tests/executing-plans/test-task-start.sh` and `test-task-done.sh` into `npm test`.
- **Security audit & documentation (2026-09-21)**:
  - Full-repo scan: 0 npm advisories, 0 hardcoded secrets, 0 world-writable files. Regression floor **365 assertions** (Node.js 170, Bash 67, PowerShell 128).
  - [`SECURITY.md`](SECURITY.md) records argv `task-done` execution, export-gated `diagnosing-superpowers`, deferred-export grep, remote-safety, and `.devin/` gitignore.
  - All four READMEs badge **v6.4.1** and document the same audit floor.

## [6.3.10] - 2026-09-17

### Universal Setup Key Conflict Resolution, Content Cache Stat Integrity & Exit Code Safety

- **Universal Global Setup Key Discovery & User Field Preservation (`src/setup-runner.ts`)**:
  - **Multi-Root Key Conflict Resolution (`updateJsonConfig`)**: Defensively queries all recognized server root keys (`servers`, `mcp`, `mcpServers`) before insertion, preventing duplicate conflicting declarations across AI client implementations.
  - **User-Managed Fields Lossless Preservation**: Re-running setup safely merges and preserves user-authored configuration fields (`env`, `cwd`, `disabled`, `alwaysAllow`, `args`), avoiding silent configuration loss across tool upgrades.
  - **Contradictory Flag Elimination**: Prevents simultaneous presence of opposing flags (such as `disabled: true` and `enabled: true`), maintaining unambiguous client execution states.
  - **Strict Position Argument & Malformed CLI Guard (`runSetupCli`)**: Fails closed with exit code 1 when extra unexpected arguments or invalid option flags are provided.
  - **Non-Truncating Process Termination (`process.exitCode = 1`)**: Replaced abrupt `process.exit()` calls with `process.exitCode` assignment in setup CLI and server, ensuring standard I/O streams flush completely over Unix pipelines and package runners.
- **Skills Core Engine Fast-Path Cache Stat Verification & Scan Epoch Shielding (`src/skills-manager.ts`)**:
  - **Single-Stat Invalidation Verification (`tryReadFromContentCache`)**: Replaces full directory rescans on individual skill reads with a fast-path `fs.stat` verification against cached filesystem snapshots (checking device ID `dev`, inode `ino`, file size `size`, and modification time `mtimeMs`). Guarantees that symlink redirection or underlying file swapping immediately invalidates stale cache without performance penalty.
  - **Epoch Single-Flight Scanning & Clear Invalidation (`clearCache`)**: `clearCache()` monotonically increments `scanEpoch` and resets `loadingEpoch`, preventing concurrent in-flight reload operations from committing stale entries after cache invalidation.
  - **Strict Open File Descriptor Inode Verification**: `readFileNoFollow` performs canonical path checks and binds validation directly to the opened descriptor (`fd.stat()`), defending against TOCTOU races between path check and descriptor open.
- **MCP Prompt Template Robustness & Deduplication (`src/server.ts`)**:
  - **Empty Template Rejection & Structured Diagnostics (`readPromptFileSafe`)**: Detects and halts execution on empty prompt template files, outputting structured diagnostics to `stderr` and returning `McpError(ErrorCode.InternalError)` rather than serving silent blanks.
  - **Applied Interpolation Tracking**: Tracks applied template replacements, eliminating redundant or spurious legacy argument appends when caller arguments match template placeholders.
- **Automated Regression Verification Floor**:
  - Expanded test suites to **292 automated test assertions** across Node.js (163), Bash (35), and PowerShell (94) with 100% pass rate.

## [6.3.9] - 2026-09-13

### ReDoS Permanent Defense, Client Ecosystem Expansion & Desktop Setup Tooling

- **CodeQL Alert #4 (js/polynomial-redos) Resolution & YAML ReDoS Defense (`src/setup-runner.ts`)**:
  - Replaced ambiguous backtracking regex pattern `\s*(.*?)\s*$` with unambiguous prefix key matching and native `String.prototype.trim()`.
  - Introduced `extractInlineComment` linear scan algorithm ($O(N)$) for trailing comments, preventing catastrophic backtracking on padded whitespace runs.
  - Added regression test suite in `tests/setup_test.js` validating linear time execution (<1ms) against 60,000 whitespace-padded characters and negative failure branches.
  - Formally closed GitHub CodeQL Alert #4 (`js/polynomial-redos`, CWE-1333 / CWE-400 / CWE-730) with GitHub remote static analysis verification.
- **Client Setup Ecosystem Expansion (17 Supported AI Agent Clients)**:
  - Added LM Studio (`lmstudio`, `lm-studio`) setup target across macOS, Windows, and Linux targeting `~/.lmstudio/mcp.json` with `0o700` secure directory creation.
  - Added Roo Code in VS Code Desktop (`roo`, `roo-code`, `roocode`) setup target targeting Extension GlobalStorage `rooveterinaryinc.roo-cline/settings/mcp_settings.json`.
  - Enhanced YAML configuration parser (`updateYamlConfig`) to preserve inline comments on `mcp_servers:` and `superpowers:` declarations while retaining header comments and sibling servers during update and removal.
- **Desktop Client Safe Import Tooling & Delegation Exit Code Integrity**:
  - Added `setup --print-config` (optional `--bun`) to emit clean, importable JSON configurations for desktop clients (ChatWise, Cherry Studio, etc.) without filesystem side effects.
  - Enforced fail-closed defense against conflicting flags (`--target`, `--remove`, `--backup`, `--dry-run`) with `--print-config`.
  - Updated `src/server.ts` setup command delegation to strictly honor `process.exitCode`, ensuring non-zero exit codes are never overridden by `process.exit(0)`.
- **Comprehensive Desktop Integration Documentation (`docs/desktop-setup.md`)**:
  - Documented setup instructions, cross-platform paths, and configuration procedures for LM Studio, Roo Code, ChatWise (one-click & clipboard import), and Cherry Studio (JSON import & Agent binding) with official upstream references.

## [6.3.8] - 2026-09-12

### Security Hardening, Race Defense & Concurrency Inode Verification

- **Actionable Interactive Workflow Launchers**:
  - Moved `feature-pipeline` and `structured-debug` stage definitions into `src/pipelines.ts`; rendered prompts now give exact bare-name `read_skill` calls, state that execution is agent-side, preserve approval gates, and provide honest inline/sequential fallbacks when multi-agent tools are unavailable.
  - `read_skill` and direct skill-resource lookup now accept both bare names and the documented `superpowers:` prefix.
  - Published the composition guides in the npm package and exposed the canonical guide as `guide://superpowers/skill-compositions`.
  - Reworked all four READMEs and composition guides to distinguish launcher prompts from recommendations and remove non-portable slash-command and unattended-automation guarantees.
  - Verified the packaged server through a real MCP SDK stdio connection: prompt discovery, `feature-pipeline` rendering, prefixed skill loading, guide resource listing, and guide reading all succeed end to end.

- **Universal Global Setup Concurrency & Symlink Breakout Defense (`src/setup-runner.ts`)**:
  - **Allowed Roots Boundary Containment (`safeWriteConfig`)**: Enforced destination confinement within explicit user allowed roots (`homeDir`, `appData`, `localAppData`), blocking parent-directory symlink redirection attacks outside user bounds.
  - **Optimistic Concurrency & Race Conflict Defense**: Added disk content validation against `expectedContent` immediately prior to atomic `fs.renameSync`, preventing race conditions from silently overwriting newer configurations.
  - **Directory Inode & Device TOCTOU Verification**: Validates parent directory canonical path, device ID (`dev`), and inode (`ino`) before and after temporary file writes, blocking directory swap attacks during configuration commits.
  - **Fail-Closed Configuration Validation**: `updateJsonConfig` strictly rejects non-object JSON roots or server fields; `updateYamlConfig` rejects duplicate keys and non-root declarations.
- **Skills Core Engine Collision Defense & Dynamic Cache Revalidation (`src/skills-manager.ts`, `src/server.ts`)**:
  - **Deterministic Sorting & Name Collision Defense**: Catalogs directories in deterministic alphabetical order and detects alias/name collisions in `newSkillMap`, emitting diagnostic warnings and skipping duplicates rather than arbitrarily overwriting memory caches.
  - **Automatic Cache Revalidation (`CACHE_REVALIDATE_MS = 1000`)**: Transparently re-reads disk state when cache age exceeds 1 second, allowing on-disk edits to reflect immediately without requiring MCP server restarts.
  - **Platform Case-Folding & Canonical `SKILLS_PATH` Defense (`src/server.ts`)**: Applies platform case-folding (`darwin`, `win32`) and validates paths via `fs.realpathSync` (`canonicalized`) before checking against unsafe prefixes, ensuring symlinks to system roots cannot bypass blacklist checks.
- **RFC 6455 WebSocket Protocol & Resilient Stream Hardening (`skills/brainstorming/scripts/server.cjs`, `helper.js`)**:
  - **Fragmented Message Reassembly**: Added support for `CONTINUATION` (opcode `0x00`) frames with payload size aggregation (`fragmentedBytes`), enforcing `MAX_FRAME_PAYLOAD_BYTES` limits across fragmented chunks.
  - **RFC 6455 Compliance**: Strictly validates that control frames (`opcode >= 0x8`) must not be fragmented (`fin === true`) and carry ≤125 bytes. Rejects frames with non-zero RSV bits (`rsv !== 0`) and unsupported opcodes.
  - **Resilient Tail Event Compaction (`appendEvent`)**: When `events.jsonl` exceeds `MAX_EVENTS_FILE_BYTES`, retains recent newline-delimited records rather than clearing the entire history, preserving recent context while preventing file bloat.
  - **Secure Append Mode**: Opens event files with `O_RDWR | O_APPEND | O_CREAT | O_NOFOLLOW` ensuring atomic file truncation and read operations.
- **Shell & PowerShell Script Command Injection Defense & Unicode Resiliency**:
  - **Test Runner Command Injection Defense (`find-polluter.sh`, `find-polluter.ps1`)**: Supports caller-supplied test commands through safe array expansion (`"${TEST_COMMAND[@]}"` and `& $testCommand @testCommandArgs`), while using `while IFS= read -r` loops to safely parse test paths containing spaces.
  - **CDPATH Redirection Sanitization (`sdd-workspace`)**: Sanitizes `CDPATH=''` before all `cd` operations, neutralizing directory redirection attacks in environments with configured `CDPATH`.
  - **Lossless Unicode Plan Marker Persistence (`sdd-workspace.ps1`)**: Writes plan marker files with `[System.Text.UTF8Encoding]::new($false)` (UTF-8 without BOM), ensuring lossless Unicode path round-tripping across PowerShell executions.
- **Comprehensive Regression Verification**:
  - Expanded test suites to **274 automated test assertions** across Node.js (145), Bash (35), and PowerShell (94), achieving 100% pass rate with 0 failures and 0 regressions.

## [6.3.7] - 2026-09-12

### Upstream Sync — Batches 1–4 (obra/superpowers PRs #1966, #2196, #2228, #2229, #2237, #2255, #2258, #2259, #2262, #2263, #2265, #2270, #2271, #2274, #2276; dev 3b4f2ca, 069edf3)

Adopted the newest post-v6.3.0 upstream skill, script and git-safety refinements while preserving all fork-specific security hardening and PowerShell support:

**Batch 1 — skill routing & bookkeeping**

- **Automatic Skill Routing (PR #2229)**: `systematic-debugging` and `test-driven-development` descriptions now name their typed trigger phrases (`"systematic debug"`, `"tdd"`, `"write the test first"`, …) and cross-route to the sibling skill when the request is actually the other one — improving skill selection inside MCP hosting clients.
- **Evidence Without a Test Command (PR #2270)**: `verification-before-completion` gains the "When There Is No Test Command" section: for reports, research, audits, and correspondence, re-open the artifact in the same message, prove what can be proven from the checklist, and account for every part of the request — while claiming *complete*, never *right*.
- **Open Questions Stay Open (PR #2263)**: `brainstorming` now states that a request for context (trade-offs, implications, examples) is not an answer; the same question is re-asked until the human decides.
- **Contextual Execution Handoff (PR #2265)**: `writing-plans` requires a plan-specific recommendation (subagent-driven vs inline) with a one-line rationale instead of a hardcoded default.
- **Plan Checkbox Bookkeeping (PR #2237)**: `executing-plans` and `subagent-driven-development` now tick the plan file's steps (`- [ ]` → `- [x]`) in the same message as the completion bookkeeping, preventing the human-readable plan from drifting from the controller ledger.

**Batch 2 — intent gates & handoff review**

- **Brainstorming Intent Gates (upstream dev `3b4f2ca`, PR #2258)**: `brainstorming` gains an "Establish Shared Understanding" stage (discover the intended outcome, write it back for correction, carry it into the chosen artifact) and a rewritten `<HARD-GATE>` that enumerates each path's prerequisites — conversational approval only permits writing the spec, spec approval only permits invoking `writing-plans` — and forbids treating one approval as permission to skip later stages.
- **Planning-Handoff Review (PR #2271)**: the old "Spec Self-Review" checklist becomes a scored planning-handoff review: simulate the next planning stage, rate readiness 0.0–9.9, build a weighted burden ledger (minor/major), run exactly one bounded improvement pass, then reassess both drafts read-only and restore the original when the revision does not strictly lower total burden. The review never grants permission to begin planning.
- **Saved-Plan Review Gate (upstream dev `069edf3`, reconciled with PR #2265)**: `writing-plans` now asks the human to review the saved plan before execution; when an execution method was already supplied it preserves that method, and when none was supplied the handoff prompt carries a plan-specific recommendation with a one-line rationale.

**Batch 3 — git-safety, SDD durability and TDD characterization**

- **Remote-Safety Boundary (PR #2228)**: `using-git-worktrees` requires `--no-track` when branching from a shared ref plus a `git branch -vv` check that must show no shared upstream (`--unset-upstream` before the first commit); `executing-plans` keeps commits local (no push/pull/fetch) and forbids rewriting shared branches (`git revert` only); `implementer-prompt.md` adds a "Your Git Work Stays Local" contract that routes any mid-task push demand to the controller as BLOCKED.
- **Discoveries Ledger (PR #2274)**: the SDD progress ledger gains a `## Discoveries` section — implementers report "Discoveries for later tasks", the controller copies them into the ledger, and a controller resuming after compaction composes dispatch clause (3) from that section instead of recollection.
- **Deferred Findings Export (PR #2255)**: before a plan workspace is deleted, grep the ledger for its `Ruling:`, `minor (deferred)` and `parked` lines and carry them verbatim into a durable artifact — a "Deferred items" checklist in the PR description (Option 2) or a committed `docs/superpowers/follow-ups/<plan-basename>.md` (Option 1); `finishing-a-development-branch` carries the same obligation from its side, and the process graph now routes through the export before deletion.
- **Greenfield SDD Scripts (PR #2276)**: `sdd-workspace` falls back to the current directory when no repository exists yet (a greenfield plan's Task 1 often creates it), so pre-repo briefs are not orphaned, while `review-package` refuses with an actionable exit-2 message instead of git's bare "not a git repository". The `.ps1` twins carry the same behavior, including a fix that canonicalizes the fallback root and reads `$LASTEXITCODE` without an early-terminating pipeline.
- **TDD Characterization Guard (PR #2196)**: `test-driven-development` gains a five-step procedure for behavior-preserving refactors (name the behavior and mutation, observe the pass, empty-diff precondition, mutation plus VCS restore with `git diff --exit-code`, refactor while staying green), and `writing-good-tests.md` points at it from the boundary and mutation-check sections.

**Batch 4 — upstream content sync & upstream drift reporting**

- **Brainstorm Host Defaults (PR #2262)**: `start-server.sh` takes its bind and URL host defaults from `BRAINSTORM_HOST` / `BRAINSTORM_URL_HOST`, so containers and tunnels stop repeating `--host`/`--url-host`; an explicit flag still wins because the env defaults are applied before argument parsing. The fork's `.ps1` twin carries the same contract (fork-authored — upstream's PR touches the bash script only) and keeps the loopback guard, so a non-loopback value is refused before launch on the PowerShell path and by the companion server on the bash path. The PS1 session id also stopped being `$PID`-based alone: a second start in the same second from one pwsh host used to resolve to the same session directory and die on the live launch's redirected log handle.
- **Moving Content Into a Skill (PR #2259)**: `writing-skills` gains the mechanical re-resolution procedure for moved content — assert every relative target exists from the new depth, then re-read `above`/`below`/`earlier`/`later` references, because a dangling link fails silently — plus a matching quality-checklist item.
- **SDD Review-File Contract (PR #1966)**: SDD task reviewers write their full report to a review file (brief `…/task-N-brief.md` → review `…/task-N-review.md`) and return under 15 lines: verdicts, ⚠️ items, one line per Critical/Important finding, a Minor count, and the path. Fix subagents receive the review file path for the full detail, and scoped re-reviews append to the same file. The contract is exposed over MCP as a new `review_file` argument on `sdd-task-reviewer` and `sdd-re-review` (derived from the report or brief file's `-review.md` sibling when omitted, and replaced by that sibling when the requested path normalises to the report or brief file, so a reviewer is never pointed at the implementer's report); the comparison happens on resolved paths, so `./` segments, duplicated separators and `..` links cannot slip past it. The same release declares the `fix_base_sha` alias on `sdd-re-review` and substitutes it into `[FIX_BASE_SHA]`, a placeholder the prompt had been dropping silently.
- **Upstream Drift Report (fork-only)**: [`scripts/upstream-drift.js`](scripts/upstream-drift.js) with [`tests/upstream-sync-baseline.json`](tests/upstream-sync-baseline.json) records the upstream blob SHAs of every adopted skill file (obra/superpowers@dev `3a8bdc11`, 51 files, 14 skills). `npm run drift` reports adopted files that changed, appeared or disappeared upstream, tracked files missing from this fork, upstream skills the fork does not adopt, and fork-only additions; `npm run drift:record [-- --ignore <skill>]` refreshes the baseline and prints what moved since the previous one. Offline by default; reads the upstream tree through `gh api` with a public GitHub API fallback, and writes nothing but the baseline file. A truncated tree remains reportable as partial in fetch mode but is rejected before `--record` can replace the last complete baseline.
- **MCP Surface Coverage Test (fork-only)**: [`tests/mcp_coverage_test.js`](tests/mcp_coverage_test.js) asserts one MCP resource per `skills/*/SKILL.md` whose served content is that skill's own body, that the prompt inventory matches all four READMEs exactly (counts and names, per language), and that the composition guide references only real surfaces.
- **Skipped (PR #2257)**: `docs/porting-to-a-new-harness.md` is harness porting material this fork deliberately does not carry.

### Notes
- Upstream's escaped-quote description format (`description: "... \"tdd\" ..."`) was adapted to unquoted YAML plain scalars so the fork's `SkillsManager` frontmatter parser emits clean descriptions over MCP without literal backslashes.
- Fork-local refinement: the Planning-Handoff Review now requires committing the selected draft (and any later user-requested changes) before the User Review Gate, so the gate never points at an uncommitted revision; re-apply if upstream fixes this in PR #2271.
- The Anti-Pattern paragraph's "required design" wording for the spike path was kept verbatim for upstream sync parity (upstream dev `3b4f2ca` owns that wording).
- Upstream's eval record (`docs/superpowers/specs/2026-08-22-tdd-refactor-characterization-eval-results.md`) and its Claude-Code test harness (`tests/claude-code/test-sdd-workspace.sh`) were intentionally not imported: the fork has no evals tree, and the greenfield behavior is covered instead by `tests/sdd/test-sdd-workspace.sh` (5 assertions) and `tests/powershell/test-sdd-workspace.ps1` / `test-review-package.ps1` (4 assertions).
- The PowerShell `sdd-workspace.ps1` change also fixes two latent bugs in the fork's own script: `$base` was built from the unresolved cwd (macOS `/var` vs `/private/var`), and `$LASTEXITCODE` could be stale after a piped `Select-Object -First`.
- The reviewer's under-15-line final message is a deliberate trade: the controller is told not to read the review file during the loop, so when it ledgers a task's deferred minors it copies those one-liners from the review file's Minor section — the source the deferred-findings export depends on.
- The drift baseline records only files this fork actually ships. Upstream material inside skills the fork does not adopt is reported as a decision (`--record --ignore <skill>`) rather than as drift, so `--fail-on-drift` stays meaningful.
- `package.json` now declares `engines.node >= 18`, the floor the drift tool's `fetch` fallback and the existing tooling already assume, so an older runtime fails npm's engine check instead of breaking later.
- Batch 4 was audited by two independent fresh-context reviewers (correctness + regression/scope) before release. Their findings are part of this release: the PowerShell session-id collision, the unverified `review_file` argument, the fence-blind documentation scan, the drift bucket semantics and the SDD Minor-findings contradiction were all found and fixed, and each new guard is mutation-verified. A second, independent audit of the release notes themselves then corrected the regression floor, the undisclosed `fix_base_sha` change, the `review_file` wording, a stale test banner and the render-graphs count, and produced the path-normalisation guard with its two new checks.

### Release-Readiness Hardening
- The Bash host-default suite and PowerShell brainstorm suite now pass `--background` explicitly. This isolates them from `CODEX_CI`'s intentional foreground default and prevents the test runners from waiting for the companion server's four-hour idle timeout.
- `drift:record` now fails closed on a truncated GitHub tree before calculating or writing a replacement baseline; the existing drift test covers both complete and truncated responses without increasing the labeled suite count.
- Corrected the security regression total to **264 assertions**: Node.js 139 + Bash 35 + PowerShell 90. The temporary 270/145 figure had no matching test output and was removed from every current release claim.
- Synchronized `package-lock.json` root metadata to v6.3.7 and Node `>=18`. Normalized the npm repository URL and both CLI `bin` paths so `npm publish --dry-run` completes without manifest-correction warnings; a packed-install smoke test confirms both command links are executable.

### Testing
- [`tests/upstream_sync_test.js`](tests/upstream_sync_test.js) (registered in `npm test`): 22 labeled checks covering Batches 1–4 — typed trigger phrases, the no-test-command evidence section, the open-question rule, contextual handoff, plan-checkbox bookkeeping, brainstorming intent gates, the planning-handoff review, the saved-plan review gate, remote-safety, the Discoveries ledger, deferred-findings export, greenfield SDD scripts, the TDD characterization guard, brainstorm host defaults on both shells, moved-content link re-resolution, the SDD review-file contract, and the `SkillsManager` description pipeline (no escaped quotes).
- Full suite green under `CODEX_CI=1`: **264 assertions total** — 8 npm suites with 139 assertion checkmarks (including `tests/mcp_coverage_test.js`, `tests/drift_test.js`, and the review-file identity checks in `tests/prompts_compositions_test.js`); [`tests/sdd/test-sdd-workspace.sh`](tests/sdd/test-sdd-workspace.sh) 16 assertions; [`tests/brainstorming/test-start-server-env-hosts.sh`](tests/brainstorming/test-start-server-env-hosts.sh) 11 assertions; [`tests/writing-skills/test-render-graphs.sh`](tests/writing-skills/test-render-graphs.sh) 8 assertions; PowerShell suite 90 assertions across 5 files.
- Release checks also pass: `tsc --noEmit`, `npm audit --omit=dev` (0 vulnerabilities), live `--fetch --fail-on-drift` (0 adopted-file drift, complete tree), `npm ci --dry-run`, `npm publish --dry-run`, packed CLI installation, and `git diff --check`.

### Documentation
- All four READMEs (`README.md`, `README.zh-TW.md`, `README.ja.md`, `README.ko.md`) gained the v6.3.7 release section and version badge; release sections were pruned back to the documented latest-two policy. [`SECURITY.md`](SECURITY.md) gains the v6.3.7 upstream-sync notes and refreshed current-status heading.
- [`docs/skill-compositions.*`](docs/skill-compositions.md) now declares the English document the source of truth (all four languages carry the note), documents the Remote-Safety Boundary as a fifth architectural principle, and reflects the Batch 1–3 behavior changes (planning-handoff review, no-test-command evidence, deferred-findings export, TDD characterization guard), lists the new `review_file` argument for both SDD prompts, and drops a duplicated section heading in the ja/ko copies.
- All four READMEs gained a "Keeping Up with Upstream" section documenting the drift commands, offline mode, `--ignore` flow, and truncated-tree write protection. Their v6.3.7 release notes also record the `CODEX_CI` test isolation and package metadata fixes. [`SECURITY.md`](SECURITY.md) section 6 reflects the reproducible 264-assertion regression floor (was 174).

## [6.3.6] - 2026-09-06

### Performance
- **Extreme Performance Optimization (2x~8.1x Speedup)**:
  - **Parallel Skill Discovery**: Upgraded `SkillsManager.listSkills` to concurrent asynchronous directory traversal (`Promise.all`) combined with pre-resolved root path caching, cutting cold-start skill indexing latency from 4.79ms to 2.35ms (**2.04x speedup**).
  - **High-Velocity In-Memory Canonical Caching**: Introduced canonical realpath-keyed caching with aliasing for `readSkillContent`, dropping repeated skill reads from 0.013ms to 1.6µs (**8.1x speedup**).
  - **Frontmatter Slicing & ReDoS Defense**: Replaced full-document regular expression scans in `parseFrontmatter` with targeted 64 KB prefix buffer slices, eliminating GC pauses and quadratic ReDoS risks on large skill files.
  - **JSON Parsing Fast-Path**: Implemented native JSON trial in `stripJsonComments` (`src/setup-runner.ts`), accelerating non-commented JSON configuration reads to 0.55µs (**5.1x speedup**).
  - **Parallel Multi-Target Bundler**: Replaced sequential builds in `esbuild.js` with `Promise.all` across 4 build targets, reducing build time to ~50ms (**~42% speedup**).

### Security & Architecture (FIX ALL)
- **Dual-Subagent Code Review & Robustness Hardening**:
  - **Partial-Read Buffer Truncation Defense**: Implemented an accumulator loop (`while (totalRead < fileSize)`) in `SkillsManager.readFileNoFollow`, ensuring full buffer delivery under high disk concurrency and slow storage systems.
  - **Scan Epoch Concurrency Shield**: Added a monotonic `scanEpoch` counter in `listSkills` to prevent out-of-order asynchronous reloads from clobbering updated skill catalogs.
  - **Canonical Path Cache Invalidation**: Unified cache indexing on physical canonical paths (`realFilePath`) and linked aliases in `canonicalPathMap`, completely eliminating symlink cache drift during force reloads.
  - **System Blacklist Expansion**: Added macOS `/private/etc` and `/private/var` into `getSafeSkillsPath`, guarding against privilege directory pointer attacks.
  - **Symlink Target Defense in Configuration Writes**: `safeWriteConfig` verifies `fs.lstat` and realpaths before writes, blocking symlinks pointing to sensitive system locations.
  - **Strict TypeScript & Rule 7 Zero-Defect Compliance**: Cleaned up unused dead code (`exists`), enforced clean compilation under `--noUnusedLocals --noUnusedParameters`, and eliminated all unhandled or untyped empty catch blocks.

### Testing & Verification
- **Full Regression Test Suite**:
  - 85 core unit and end-to-end integration tests with 174 regression assertions passing at 100% across all test suites (`edge_cases_test.js`, `run_test.js`, `brainstorm_server_test.js`, `prompts_compositions_test.js`, and `setup_test.js` with 33 passed tests).
  - Updated [`SECURITY.md`](SECURITY.md), `tests/code_review_report.md`, and `tests/performance_optimization_report.md`.

## [6.3.5] - 2026-09-05

### Added
- **7 New AI Agent & Editor Harnesses Support (`src/setup-runner.ts`, `scripts/install.sh`)**:
  - Expanded universal one-click setup engine to support 7 additional AI developer platforms, bringing total coverage to 15 major AI environments:
    - **GitHub Copilot (VS Code Insiders)** (`Code - Insiders/User/mcp.json`, strictly isolated physical configuration path preventing collisions with Stable VS Code, aliases: `copilot-insiders`, `vscode-insiders`, `code-insiders`, `insiders`, `insider`, `vscode-insider`, `code-insider`, `copilot-insider`)
    - **QwenPaw (Personal Agent Workstation)** (`~/.qwenpaw/config.json`, backward-compatible with `copaw`, aliases: `qwenpaw`, `qwen-paw`, `copaw`)
    - **Cline (VS Code / CLI)** (`.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json`, aliases: `cline`, `claude-dev`)
    - **Kilo Code** (`~/.config/kilo/kilo.jsonc` with adaptive `"mcp"` root and array-based command schema, aliases: `kilo`, `kilocode`, `kilo-code`)
    - **Qoder** (`~/.qoder/settings.json`, alias: `qoder`)
    - **Kiro** (`~/.kiro/settings/mcp.json`, aliases: `kiro`, `kiro-code`)
    - **Trae** (`.../Trae/User/mcp.json`, cross-platform support for macOS, Windows, Linux, and Trae CN)
  - Added `"json-mcp"` schema format type to dynamically handle Kilo Code's unique dictionary structure.
  - Enforced Single Source of Truth (SSOT) by wiring `harness.defaultConfig(cmd, args)` directly through `runSetup` into `updateJsonConfig`.

### Security & Auditing
- **Dual-Subagent Architectural & Code Quality Review**:
  - Dispatched specialized Architectural & Security Reviewer and Quality & Edge-Case Reviewer subagents.
  - Verified atomic writes (`crypto.randomBytes(8)` + `flag: "wx"`), symlink containment, least-privilege permissions (`0o700`/`0o600`), and zero-pollution disk defaults across all 15 harnesses.
  - Verified physical configuration isolation between VS Code Stable and VS Code Insiders, ensuring independent additions, updates, and removals.
  - Completed comprehensive project-wide security review and refreshed [`SECURITY.md`](SECURITY.md) with 173 automated regression test assertions.

### Testing & Documentation
- **Automated Test Suite Expansion (`tests/setup_test.js`)**:
  - Expanded setup regression tests from 21 to 32 tests (100% pass rate), adding end-to-end sandbox creation, aliases, co-existence, and update assertions for Copilot Insiders, Claude Desktop, Kimi Work, and Hermes Desktop.
- **Multilingual Documentation Alignment**:
  - Synchronized supported harness directories and one-click commands across all 4 localized READMEs ([`README.md`](README.md), [`README.zh-TW.md`](README.zh-TW.md), [`README.ja.md`](README.ja.md), [`README.ko.md`](README.ko.md)).
  - Cleaned up obsolete metric residues in `tests/global_setup_verification.md`.

## [6.3.4] - 2026-09-05

### Universal One-Click Global Setup Engine (`src/setup-runner.ts`, `scripts/`)
- **Multi-Harness Targeted Setup**:
  - Engineered a universal, zero-dependency configuration engine supporting 8 initial AI agent environments:
    - **Antigravity (Google DeepMind)** (`~/.gemini/config/mcp_config.json`)
    - **Pi Desktop / Pi Agent** (`~/.pi/agent/mcp.json`)
    - **Cursor** (`~/.cursor/mcp.json`)
    - **GitHub Copilot (VS Code)** (`User/mcp.json` with `servers` format and `stdio` type)
    - **Hermes Desktop / Agent** (`config.yaml` / `%LOCALAPPDATA%\hermes\config.yaml`)
    - **Kimi Work / Kimi Code** (`~/.kimi-code/mcp.json`)
    - **Claude Desktop** (`claude_desktop_config.json`)
    - **Devin Desktop (formerly Windsurf)** (`mcp_config.json`)
  - Registered CLI binaries in `package.json`: `superpowers-setup` and `superpowers-mcp setup`.
  - Built shell wrappers [`scripts/install.sh`](scripts/install.sh) (macOS & Linux) and [`scripts/install.ps1`](scripts/install.ps1) (Windows PowerShell) for seamless remote one-line installation (`curl` / `irm`) and local repository execution.
- **Explicit Consent & Anti-Virus Design**:
  - Strictly requires explicit target specification via `--target <client>` (or `-t`).
  - Completely abolished unprompted broad disk scanning or blind crawling (`--all` removed); executing without a target safely prints interactive guidance with zero filesystem reads or writes.
- **Atomic File Operations & Race Defense (`safeWriteConfig`)**:
  - Non-destructive atomic write pattern utilizing temporary files scoped to the configuration directory with process ID and a cryptographically secure 8-byte hexadecimal nonce (`crypto.randomBytes(8)`).
  - Enforces `flag: "wx"` (exclusive creation, eliminating symlink hijacking) followed by atomic commit via `fs.renameSync`.
- **Symlink Boundary Preservation & Least-Privilege Security**:
  - Resolves target paths through `fs.realpathSync` to preserve symbolic link destinations while guarding containment boundaries.
  - Automatically restricts newly created directories to mode `0o700` (`rwx------`) and files to `0o600` (`rw-------`) or source permissions. Pre-write backup files (`.bak`) strictly inherit source permissions.
- **Injection-Free Serialization & Prototype Pollution Defense**:
  - All command arguments injected into YAML and JSON are defensively escaped using `JSON.stringify`.
  - Config parser supports JSONC (comment stripping and trailing comma tolerance) and validates dictionary structures via `isPlainObject`, blocking Prototype Pollution and root Array corruption.
- **CLI Transport Stdio Isolation**:
  - `src/server.ts` routes `setup` arguments in `main()` prior to initializing any MCP Stdio transport, preventing protocol deadlock or stdout pollution.
- **Automated Test Suite (`tests/setup_test.js`)**:
  - Added 32 comprehensive unit tests validating config formats (including `json-mcp`), JSONC comment handling, YAML injection protection, cross-platform path resolution, anti-bulk target consent, and sandbox atomic writes (100% PASS).

### Skill Compositions & End-to-End Pipelines (`docs/skill-compositions.*`, `src/server.ts`)
- **New Workflow Prompts**:
  - Registered 3 new MCP workflow prompts:
    - `feature-pipeline`: End-to-end feature delivery orchestration (`brainstorming` ➔ `writing-plans` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`).
    - `structured-debug`: Systematic root-cause debugging with worktree isolation, parallel agent investigation, failing reproduction tests (TDD), fix resolution, code review, and branch finishing.
    - `skill-composition`: Context-aware workflow dispatcher recommending optimal multi-skill compositions for large refactoring, legacy codebase safety nets, or onboarding.
- **Dedicated Multi-Language Documentation (`docs/`)**:
  - Created localized, comprehensive workflow guides across 4 languages with inter-linking navigation:
    - [`docs/skill-compositions.md`](docs/skill-compositions.md) (English)
    - [`docs/skill-compositions.zh-TW.md`](docs/skill-compositions.zh-TW.md) (Traditional Chinese)
    - [`docs/skill-compositions.ja.md`](docs/skill-compositions.ja.md) (Japanese)
    - [`docs/skill-compositions.ko.md`](docs/skill-compositions.ko.md) (Korean)
  - Standardized visual layouts with horizontal Mermaid flowcharts (Pipeline 1: Feature Pipeline, Pipeline 3: Large Refactoring, Pipeline 4: Legacy Safety Net) and ASCII workflow diagrams in all 4 READMEs.
- **Skill Authoring & Metadata Standards**:
  - Enhanced [`skills/using-superpowers/SKILL.md`](skills/using-superpowers/SKILL.md) with the Skill Compositions & Pipelines section.
  - Enhanced [`skills/writing-plans/SKILL.md`](skills/writing-plans/SKILL.md) and [`skills/subagent-driven-development/implementer-prompt.md`](skills/subagent-driven-development/implementer-prompt.md) with `Recommended Skill` task metadata standards and controller-to-subagent dispatch protocols.
- **Automated Composition Tests (`tests/prompts_compositions_test.js`)**:
  - Added 7 comprehensive test assertions validating prompt discovery, stage integrity, dynamic scenario focusing, parameter trimming, cascading injection prevention, and unknown prompt rejection (100% PASS).

### MCP Prompts Security Hardening & Lifecycle Fixes (`src/server.ts`)
- **Cascading Placeholder Injection Defense**:
  - Upgraded `interpolateTemplate` to a single-pass regular expression replacement engine with sorted, escaped keys, eliminating cascading/nested placeholder expansion vulnerabilities.
- **Universal String Argument Clamping & Prototype Defense**:
  - Enforced universal `getStringArg` with a 32 KB clamp (`MAX_PROMPT_ARG_LENGTH = 32 * 1024`) and `hasOwnProperty` validation across all 9 prompts, eliminating ReDoS and memory exhaustion hazards.
- **Input Sanitization & Balanced Syntax**:
  - Sanitized `featureName` stripping newlines and resolved unescaped parentheses in `spec-reviewer`.
- **Complete Debugging Lifecycle**:
  - Augmented `structured-debug` with Stage 6 (findings resolution via `receiving-code-review`) and Stage 7 (branch finishing and cleanup via `finishing-a-development-branch`).

### Upstream Architecture Alignment & Worktree Compatibility
- **Architecture Guards & Template Interpolation**:
  - Aligned upstream architecture guards and dynamic prompt placeholder interpolation for SDD implementers and plan reviewers.
  - Fully compatible with Git Worktrees (`.worktrees/task-<N>`) and plan shapes (`skeleton-first` vs `task-by-task`).
  - Extended regression coverage in `tests/run_test.js` verifying prompt arguments and placeholder interpolation.

### Documentation Refactoring & Hygiene
- **Unified 14-Skills Overview Matrix**:
  - Unified the 14-skills overview tables across all 4 language READMEs (`README.md`, `README.zh-TW.md`, `README.ja.md`, `README.ko.md`), aligning SDLC phases, core value propositions, and community-recommended scenarios.
- **One-Click Global Setup Guide**:
  - Added detailed setup instructions organized by Operating System and AI Agent Harness with exact copy-pasteable commands.
- **Acknowledgments & Section Streamlining**:
  - Restored upstream Acknowledgments sections in all 4 language READMEs.
  - Streamlined README changelog sections to retain the latest 2 releases.

### Comprehensive Security Audit & Verification
- **Zero-Vulnerability Verification**:
  - Executed repository-wide security scan; `npm audit` confirms **0 vulnerabilities** with exact dependency overrides for `hono` (^4.13.7), `@hono/node-server` (^2.1.1), `fast-uri` (^4.1.3), and `qs` (^6.16.0).
  - Confirmed 0 secrets, 0 world-writable files, and 0 dangerous dynamic code evaluations (`eval`, `new Function`, `innerHTML`).
- **All Test Suites Passing (100% PASS)**:
  - Validated all 5 test suites (`tests/edge_cases_test.js`, `tests/run_test.js`, `tests/brainstorm_server_test.js`, `tests/prompts_compositions_test.js`, and `tests/setup_test.js`).
  - Updated [`SECURITY.md`](SECURITY.md) and `tests/security_audit_report.md` with the v6.3.4 security status matrix and audit findings.


## [6.3.3] - 2026-08-29

### MCP Protocol & Multi-Harness Expansion

- **MCP Standard Prompts Support (`src/server.ts`)**:
  - Implemented `ListPromptsRequestSchema` and `GetPromptRequestSchema` handlers, registering 6 standard prompts for seamless IDE prompt-picker usage:
    - `session-start`: Superpowers system context injection.
    - `sdd-implementer`: Implementer subagent prompt with optional `task_description` and `plan_file` arguments.
    - `sdd-task-reviewer`: Task reviewer subagent prompt with optional `task_description` and `review_target` arguments.
    - `sdd-re-review`: Scoped re-review prompt for delta-only fix iterations.
    - `spec-reviewer`: Adversarial specification reviewer prompt.
    - `plan-reviewer`: Adversarial implementation plan reviewer prompt.
- **Platform Reference Mappings (`skills/using-superpowers/references/`)**:
  - Added [`references/devin-tools.md`](file:///Users/poseidomhung/Documents/github/Infinity/superpowers-mcp/skills/using-superpowers/references/devin-tools.md) for Devin CLI tool resolution (`invoke_subagent`, `skill`, `task_list`).
  - Added [`references/opencode-tools.md`](file:///Users/poseidomhung/Documents/github/Infinity/superpowers-mcp/skills/using-superpowers/references/opencode-tools.md) for OpenCode tool resolution (`use_skill`, `find_skills`).
  - Updated [`skills/using-superpowers/SKILL.md`](file:///Users/poseidomhung/Documents/github/Infinity/superpowers-mcp/skills/using-superpowers/SKILL.md) Platform Adaptation table.
- **Multi-Lingual Documentation Alignment**:
  - Refined top header sections of `README.md`, `README.zh-TW.md`, `README.ja.md`, and `README.ko.md` with explicit MCP protocol feature tables (Tools / Prompts / Resources) and the extended multi-harness support matrix.
- **Test Suite Expansion (`tests/run_test.js`)**:
  - Added automated assertions for `prompts/list` and `prompts/get` parameter injection.

### Upstream Enhancements: Skeleton-First Architecture & Wave Dispatch

Adopted upstream `skeleton-alternative` capabilities and security hardening:

- **writing-plans — Two Plan Shapes Router & Skeleton-First Plans**:
  - `skills/writing-plans/SKILL.md` adds the **Two Plan Shapes** router (`task-by-task` default vs `skeleton-first` alternative) to classify the plan shape upfront.
  - New [`skills/writing-plans/skeleton-first-plans.md`](file:///Users/poseidomhung/Documents/github/Infinity/superpowers-mcp/skills/writing-plans/skeleton-first-plans.md) defines the Walking Skeleton approach (Task 1 creates the thinnest running end-to-end slice across all subsystems), Task Contracts (precise interfaces/success criteria instead of handwritten code scripts), and explicit `Tier: mechanical | judgment` tagging.
- **subagent-driven-development (SDD) — Wave Dispatch & Parallel Worktree Protocol**:
  - `skills/subagent-driven-development/SKILL.md` gains **Dispatch Plan** scanning for `Plan shape: skeleton-first` plans, grouping file-disjoint tasks into waves for concurrent dispatch.
  - Adds the **Parallel Worktree Protocol**: each concurrent task runs in its own dedicated Git Worktree (`.worktrees/task-<N>`), with integration merges executed sequentially in plan order and merge-conflict remediation via implementer resume.
  - Step 5 now appends a `Plan holds` / `Amendment:` check line after task completion to apply plan-level corrections before subsequent task dispatches.
- **SDD — Tier-Driven Model Selection**:
  - SDD controller and [`implementer-prompt.md`](file:///Users/poseidomhung/Documents/github/Infinity/superpowers-mcp/skills/subagent-driven-development/implementer-prompt.md) follow the plan's `Tier:` tag (mechanical → fast/cheapest model, judgment → standard mid-tier model) to optimize tokens and execution speed without re-litigating tiers at dispatch.
- **writing-skills — Binary Execution Hardening in `render-graphs.js`**:
  - Switched from `execSync` shell execution to `execFileSync('dot', ...)` for Graphviz CLI invocations, preventing shell interpretation hazards and improving cross-platform reliability while maintaining full CommonJS compatibility.

## [6.3.1] - 2026-08-18

### Upstream Enhancements & Robustness Hardening

Adopted post-v6.3.0 upstream improvements across SDD, TDD, Code Review, and Brainstorming workflows with cross-platform (Bash & PowerShell) support:

- **subagent-driven-development (SDD) — Ownership Markers & Path Normalization**: `sdd-workspace` and `sdd-workspace.ps1` now write and check `plan-path` ownership markers in `.superpowers/sdd/` workspaces. Plans with identical basenames across different directories (e.g. `docs/alpha/plan.md` vs `docs/beta/plan.md`) resolve to distinct, non-colliding workspaces with parent directory or counter suffixes, eliminating artifact and ledger overwrites.
- **SDD — Review Package Range Mechanical Guards**: `review-package` and `review-package.ps1` now enforce `git merge-base --is-ancestor BASE HEAD` and `git rev-list --count BASE..HEAD > 0` (exiting with code 3 on error) to reject invalid or empty commit ranges and prevent false-pass review approvals.
- **SDD — Helper Execution Resilience**: `task-brief` and `review-package` now invoke `sdd-workspace` via explicit `"${BASH:-bash}"` so helpers execute cleanly even if executable bits (`+x`) are lost during archive extraction or cross-environment migration.
- **test-driven-development (TDD) — Project Suite Verification Floor**: `skills/test-driven-development/SKILL.md` explicitly defines "green" as passing the entire repository test suite (e.g., bare `npm test`, `pytest`, `cargo test`) before declaring a task complete, preventing omissions of broken existing tests.
- **requesting-code-review — Merge-Base Anchoring**: `skills/requesting-code-review/SKILL.md` now anchors multi-commit review `BASE_SHA` to `git merge-base origin/main HEAD` to prevent phantom deletions when `origin/main` advances.
- **brainstorming — Tooling Decision Gate**: `skills/brainstorming/SKILL.md` adds a proactive tooling inquiry (linter, formatting, unit/e2e tests, fuzzing) during the Design Presentation phase for new projects, recording choices into the spec's `Global Constraints`.

### Tests
- Added `tests/sdd/test-sdd-workspace.sh` (5 assertions for bash ownership, range guards, stripped exec bit).
- Expanded `tests/powershell/test-sdd-workspace.ps1` (13 assertions) and `tests/powershell/test-review-package.ps1` (17 assertions).
- Full suites passing 100% across MCP, Security, PowerShell, SDD Bash, and Graphviz render-graphs.

## [6.3.0] - 2026-08-16

### Upstream Sync: obra/superpowers v6.3.0

Adopted the applicable upstream v6.3.0 changes while preserving all fork-specific security hardening and PowerShell support.

- **brainstorming — three-path router**: the skill now classifies every request as `spike` / `bounded` / `architectural` before asking anything, announces the path, and scales the ceremony to the path — the approval gate applies to every path, and hidden complexity upgrades the path mid-task (never downgrades). New flow graph and red-flag table.
- **subagent-driven-development — rulings, not stalls**: a running plan no longer waits on a human for conflicts, ambiguities, or plan defects — the controller rules on each, records `Ruling:` entries in the ledger, and continues; only four named conditions stop execution (irreversible/destructive operations, security-sensitive actions, out-of-worktree side effects, a plan so broken every path is a guess). Pre-flight conflict scan now produces a ledgered table; small same-shape tasks are batched into a single dispatch; subagent waits use bounded 5–10-minute stretches with reconciliation. All three prompts (implementer / task-reviewer / re-review) gain the no-subagents contract.
- **Hermes Agent support**: new `using-superpowers/references/hermes-tools.md` maps skill actions to Hermes tools (`delegate_task`, `skill_view`, …); the harness table in `using-superpowers/SKILL.md` lists it.
- **Codex guidance update**: `codex-tools.md` documents V1/V2 multi-agent differences, `fork_turns: "none"` spawns, `followup_task` fix-round resume, event-subscription `wait_agent` semantics, and a `default_subagent_model` backstop.
- **writing-plans**: plan template gains a `Spec:` field so the spec travels with the plan.
- **finishing-a-development-branch**: worktree removal-refused procedure (never `--force` on your own initiative; show the human the stakes and ask).
- **requesting-code-review**: `code-reviewer.md` gains the no-subagents contract.
- **writing-skills**: `render-graphs.js` probes `dot -V` instead of `which` (Windows-compatible); upstream test suite `tests/writing-skills/test-render-graphs.sh` (8 assertions) added.

### Fixes from dual-agent code review

- **finishing-a-development-branch**: in the merged path, choosing "Commit them to <branch>" from the removal-refused menu left the new commit on top of the merge, so `git branch -d` refused ("not fully merged") and agents could reach for `-D`, destroying the files just chosen to preserve. The procedure now instructs re-merging (or cherry-picking) into the base branch before cleanup.
- **sdd-workspace.ps1**: slug derivation switched to case-sensitive `-creplace` so `PLAN.MD` derives the same workspace name on PowerShell as `basename` does on POSIX.

### Not Adopted (deliberate deviations)

- Upstream v6.3.0 removed several brainstorming-server security controls (loopback-only bind enforcement, `O_NOFOLLOW`/fd-identity token-file reads, nonce CSP, local brand SVG, WS control-frame caps). This fork keeps its hardened v6.2.4 server and its visual-companion docs.
- Upstream deleted the `.ps1` launcher/helper scripts; this fork keeps all of them and the Windows PowerShell references in SDD docs (covered by the 64-assertion PowerShell suite).
- Upstream restructured into a plugin-only layout (hooks/, `.devin`/`.hermes`/`.kimi`/… plugin manifests, `.opencode` entry point, `src/` removal). This fork remains an MCP server for VSCode/Antigravity/Cursor and did not adopt those.

### Tests

- All suites pass: MCP flow (`tests/run_test.js`), render-graphs (8 assertions), and the PowerShell suite (64 assertions across 5 files, `tests/powershell/run-tests.sh`).

## [6.2.4] - 2026-08-09

### Upstream Alignment: Brainstorm Session-Key Persistence
- **`--project-dir` sessions now persist the session key** (`server.cjs` / `start-server.sh` / `start-server.ps1`): the key is written to `.superpowers/brainstorm/.last-token` (0o600, owner-only dir) alongside `.last-port` and reused across restarts, so an already-open browser tab's HttpOnly cookie keeps validating — restart no longer requires re-sharing the URL. Ephemeral `/tmp` sessions keep rotating the key per invocation; setting `BRAINSTORM_TOKEN` (env) still wins over the file and is never persisted.
- **Token-file read path hardened** (`readPrivateFile`): mirrors `writePrivateFile` — lstat rejects symlinks / non-regular / multi-link files, the fd is opened with `O_NOFOLLOW` and identity re-checked via `fstat`, and permissions are tightened to 0600 through the fd (never a path-based chmod, which would follow a symlink). A symlinked `.last-token` is now rejected instead of adopted as the session key (was HIGH, found by independent security review).
- **Persistence failures are now logged**: a failed token-file write emits `Failed to write private token file:` so silent per-start rotation is diagnosable (matches the port-file behavior).
- **`BRAINSTORM_TOKEN_FILE` validation**: the env value must be an absolute path; relative paths are ignored.
- **start-server.ps1 env hygiene**: the ephemeral branch now clears stale `BRAINSTORM_TOKEN_FILE`/`BRAINSTORM_PORT_FILE` from the invoking pwsh session so a prior `--project-dir` run can't leak a project key into a `/tmp` session.
- **Docs**: `visual-companion.md` documents the persistence tradeoff and the remediation path (delete `.last-token` with the server stopped to force a fresh key).

### Tests
- **`tests/brainstorm_server_test.js` (31 assertions)**: token-file persistence across restarts, pre-seeded file honored, symlinked token file rejected (skip when symlinks are unsupported), rotation preserved without a token file; test 13 wrapped in try/finally so failures can't orphan server processes or temp dirs.
- **PowerShell suite**: `.last-token` now asserted to exist and match the served key; `start-server.ps1` env-hygiene change covered by the 17-assertion brainstorming server suite.
- All suites pass: JavaScript edge-case/security, MCP flow, companion-server, and PowerShell (`tests/powershell/run-tests.sh`).

## [6.2.3] - 2026-08-05

### Security & Hardening
- **Brainstorm Server Crash Fix**: request handlers no longer let filesystem races (content dir deleted, screen file vanishing between readdir and read) crash the process with an uncaught ENOENT — screen serving and `/files/*` reads are now guarded and degrade to the waiting page / 404.
- **stop-server.sh Temp-Deletion Traversal Fix**: `/tmp/*` prefix check now resolves both paths canonically (`cd` + `pwd -P`, matching stop-server.ps1) so a session dir like `/tmp/../home/user/project` can no longer trick it into `rm -rf` on a directory outside the temp root (Linux-real, macOS-accidentally-safe).
- **Stale PID Signal Hardening (start-server.sh / start-server.ps1)**: restart paths now prove a PID is a live brainstorm server of this session (server-instance-id + cmdline check, same as stop-server) before signalling it, with process-start revalidation to narrow PID-reuse races.
- **WebSocket Handshake Validation (server.cjs)**: upgrade requests are now verified against RFC 6455 (`Upgrade: websocket`, `Connection: upgrade`, `Sec-WebSocket-Version: 13`, well-formed `Sec-WebSocket-Key`) so non-WS clients cannot enter the frame parser.
- **WebSocket Control Frame Limit (server.cjs)**: control frames (PING/CLOSE/PONG) with payloads > 125 bytes are rejected per RFC 6455 §5.5, closing the PING-amplification path; sockets are also destroyed after sending CLOSE so scripted peers cannot linger half-open.
- **MCP Resource URI Validation (src/server.ts)**: malformed percent-encoding in `skill://` resource URIs is now reported as `InvalidRequest` (-32600) instead of leaking a URIError as an internal error.
- **Symlink Swap Defense (skills-manager)**: skill reads now validate canonical containment twice and compare the opened file descriptor identity; POSIX additionally uses `O_NOFOLLOW`, while Windows rejects reparse-point swaps through the same identity check.
- **Dependency**: `hono` pinned to >=4.12.34, resolving moderate ReDoS advisory GHSA-8j4g-w8fx-2239 (CORS middleware). `npm audit` is back to 0 vulnerabilities.

### Fixed & Improved
- **Log Origin Spoofing**: `handleMessage` now spreads the client event first so a client-supplied `source` field cannot spoof the event origin in the server log.
- **helper.js**: click handler guards `e.target instanceof Element` before calling `closest`; the offline event queue is capped at 200 (drops oldest) so a long disconnect can't grow memory.
- **Regression Suite**: new `tests/brainstorm_server_test.js` (19 assertions) covering crash survival, `/files` traversal, WS handshake rejection, control-frame limits, auth, event recording, watcher resilience, oversized screens, and security headers; wired into `npm test`.
- **Watcher Resilience (server.cjs)**: the content-dir watcher now self-heals — it is re-established after the content dir is deleted and recreated (inotify watches the inode), both on demand (next page request) and on a lifecycle interval, so new screens keep triggering reload broadcasts.
- **Resource Bounds (server.cjs)**: WebSocket clients are capped at 16 with idle/partial-frame timeouts, screens larger than 20 MB are skipped through bounded reads, skill files are capped at 10 MB, the per-session events log is capped at 1 MB, and user-event log lines are capped at 4096 UTF-8 bytes.
- **Input Validation (server.cjs)**: `BRAINSTORM_PORT` must be an integer in 1024–65535, HTTP binds and displayed URL hosts must be loopback, and the WebSocket upgrade path is restricted to `/`.
- **Security Headers (server.cjs)**: added `X-Content-Type-Options: nosniff`, nonce-based CSP, and HttpOnly-only browser authentication; screen HTML cannot access the session key through page-readable storage.
- **Shell Scripts**: `start-server.sh` resolves a relative `--project-dir` against the caller's cwd up front (a relative session path previously resolved against the wrong directory after `cd`); `start/stop-server.ps1` no longer assign to the read-only automatic variable `$IsWindows` (case-insensitive) — they use a separate name with an `OSVersion.Platform` fallback so Windows PowerShell 5.1 takes the correct branch.
- **SkillsManager**: `findSkill` no longer rejects skill names containing consecutive dots (e.g. `a..b`) — lookups are map-only and never touch the filesystem, so only separators/null/exact `.`/`..` are blocked; a failed rescan (e.g. unreadable directory) now returns the last-good cache instead of poisoning it with an empty list; `parseFrontmatter` accepts empty `name:`/`description:` values (falls back to the directory name).

### Fixed & Improved
- **`/files/` double-`writeHead` crash (found by subagent review)**: the old catch-then-`writeHead(404)` path threw `ERR_HTTP_HEADERS_SENT` (headers already sent by the 200) and crashed the process — the exact crash class the hardening claims to eliminate. Files are now read *before* headers are sent; reads also use `open` + `O_NOFOLLOW` + fd-`fstat` + size cap, closing the check-then-read TOCTOU.
- **Watcher self-heal fixed for Linux (found by subagent review)**: inotify reports deletion of the watched dir as a plain `rename` event carrying the dir's own basename (no error), so the watcher stayed non-null-but-dead and was never re-armed. `onContentEvent` now detects the dir's own basename and tears the watcher down — guarded by an inode check so a late event from an old watcher can't kill a freshly re-armed one; `ensureContentWatcher` also re-arms on inode mismatch.
- **State-dir race hardening**: `appendEvent` and the events-file unlink are wrapped in try/catch so a deleted `state/` dir at runtime can't crash the server from the WS data path.
- **WS closed-flag**: after sending CLOSE, further frames are no longer parsed or dispatched (RFC 6455 §5.5.1), and the socket is paused before destruction.
- **`BRAINSTORM_TOKEN` env validation**: the operator-supplied token must match the same `^[0-9a-f]{32,}$` rule as the file source, or a fresh token is generated.
- **Server-log bound**: user-event log lines are capped at 4096 UTF-8 bytes and oversized lines are replaced with a valid truncated JSON record, so an authenticated client can't grow `server.log` without limit (events file was already capped).
- **SkillsManager last-good cache**: a missing skills dir (transient move/rename) now returns the last-good cache instead of `[]`, consistent with the readdir-failure path.
- **start-server.ps1**: `server-instance-id` is written via `[IO.File]::WriteAllText` (UTF-8, no BOM) so Windows PowerShell 5.1's BOM-emitting `Set-Content -Encoding utf8` can't break bash-side identity checks on shared session dirs.
- **start-server.sh**: a failed `cd` for a relative `--project-dir` falls back to a lexical join against the caller's cwd instead of silently dropping the requested project dir.
- **Test suite**: `pretest` builds `out/` so `npm test` works on a fresh checkout; the harness can no longer hang if the server child already exited (close-event await raced with a timeout); new regression test: an unreadable `/files/` asset returns 404 without crashing (covers the double-`writeHead` fix).

## [6.2.2] - 2026-08-05

### Security & Hardening
- **Symlink Traversal Prevention**: `SkillsManager.readSkillContent()` now uses `fs.realpath` to resolve canonical file paths before checking relative boundaries, neutralizing symlink-based arbitrary file read vectors.
- **UTF-8 BOM Compatibility**: `parseFrontmatter` and `readSkillContent` detect and strip `\uFEFF` (Byte Order Mark), preventing parsing failures or unstripped headers on files saved with UTF-8 BOM.
- **System Directory Prefix Filtering**: `getSafeSkillsPath` in `src/server.ts` upgraded to prefix-based filtering (`unsafePrefixes`), preventing `SKILLS_PATH` injection into system subdirectories (e.g. `/etc/ssh` or `C:\Windows\System32`).
- **Resource URI Compliance**: Enforced `encodeURIComponent` for resource URIs in `ListResourcesRequestSchema` and `decodeURIComponent` in `ReadResourceRequestSchema` for RFC 3986 compliance with skill names containing spaces or special characters.

### Fixed & Improved
- **Concurrency Lock Parity**: `SkillsManager.listSkills()` verifies `if (this.loadingPromise === currentPromise)` in its `finally` block, avoiding premature lock clearing when concurrent `forceReload = true` requests occur.
- **Cache Invalidation**: `listSkills(forceReload = true)` now automatically clears `contentCache`, ensuring skill file updates take immediate effect.
- **YAML Indentation Parity**: `parseFrontmatter` now handles both tab (`\t`) and space indentation for multiline description fields.
- **Edge-Case Unit Test Suite**: Added `tests/edge_cases_test.js` to continuously validate BOM handling, path traversal, symlink defense, concurrency lock behavior, and cache invalidation.

## [6.2.1] - 2026-08-04

### Fixed
- **stop-server.ps1**: `Get-CimInstance Win32_Process` is Windows-only and crashed on macOS/Linux; the process identity check now uses `ps` on Unix platforms.

### Removed
- **copilot-tools.md**: Removed orphaned reference file (already pruned upstream in v6.2.0; nothing referenced it locally).

### Added
- **PowerShell script tests** (`tests/powershell/`): 63 assertions across 5 suites covering `sdd-workspace.ps1`, `task-brief.ps1`, `review-package.ps1`, `find-polluter.ps1`, and the brainstorm `start-server.ps1`/`stop-server.ps1` lifecycle. Run with `tests/powershell/run-tests.sh`; skips gracefully when `pwsh` is unavailable.

## [6.2.0] - 2026-07-29

### Major
- **Upstream Sync with obra/superpowers v6.2.0**: Synchronized upstream improvements across all skills while preserving local security enhancements and PowerShell helpers.

### Changed
- **subagent-driven-development Restructure**: Plan-scoped workspaces (`.superpowers/sdd/<plan>/`) so concurrent plans can never read or overwrite each other's artifacts. Resume-based review-fix loop with a five-round circuit breaker. New scoped `re-review-prompt.md` for re-reviews after fixes.
- **test-driven-development**: `testing-anti-patterns.md` replaced by upstream `writing-good-tests.md`.
- **finishing-a-development-branch**: Adopted upstream rewrite (includes the same worktree-path capture fix previously patched locally; branch discard is now explicit-request-only).
- **Skills-wide compression**: Recap and persuasion sections removed across many `SKILL.md` files, reducing prompt token footprint.
- **gemini-tools.md**: Restored to the updated upstream version; `visual-companion.md` gains a Gemini CLI launch section.
- Aligned version reporting: `package.json`, `package-lock.json`, and the MCP server handshake version are now consistent.

### Fixed
- **PowerShell exit-code parity**: With `$ErrorActionPreference = "Stop"`, `Write-Error` became a terminating error so the `exit 2/3` statements never ran; SDD `.ps1` scripts now write to stderr directly and preserve the bash exit-code contract (2 = usage/validation, 3 = task not found).
- **`sdd-workspace.ps1` slug derivation**: Strips only a trailing `.md` (matching bash `basename "$plan" .md`) instead of any extension.
- **`task-brief.ps1` / `review-package.ps1` hardening**: Capture only the first output line from `sdd-workspace.ps1` so a future extra output line cannot corrupt the workspace path.
- **`find-polluter.ps1`**: Ported the `./`-prefix and `**/` collapse fixes from the bash version.

## [6.0.3] - 2026-07-25

### Security
- **Command Injection Fix**: Replaced `cp.exec()` with `cp.execFile()` in the brainstorming Visual Companion server (`server.cjs`) for the `BRAINSTORM_OPEN_CMD` launcher path, eliminating shell metacharacter injection regardless of env var content.
- **Dependency Security (overrides)**: Added `overrides` block in `package.json` enforcing minimum versions for transitive dependencies: `@hono/node-server` >= 2.0.11 (GHSA-frvp-7c67-39w9), `fast-uri` >= 4.1.1 (GHSA-4c8g-83qw-93j6, GHSA-v2hh-gcrm-f6hx), `body-parser` >= 2.3.0 (GHSA-v422-hmwv-36x6).

### Fixed
- `find-polluter.sh`: Accepts `./`-prefixed paths and supports top-level test files by collapsing `**/` in the pattern.
- `finishing-a-development-branch/SKILL.md`: Captures `WORKTREE_PATH` before Step 5 changes directory, fixing a cleanup regression. Added detached HEAD push variant for Option 2.

### Added
- Japanese (`README.ja.md`) and Korean (`README.ko.md`) README translations; all four locales now cross-link each other.

## [6.0.2] - 2026-07-16

### Added
- Windows PowerShell helper wrappers for Visual Companion startup/shutdown, subagent-driven-development task/review package generation, and systematic-debugging polluter detection.
- `SkillsManager` module for async skill discovery, metadata lookup, and content caching.
- MCP smoke test script for initialize, `list_skills`, and `read_skill` behavior.

### Security
- **WebSocket frame size validation**: Added `MAX_FRAME_PAYLOAD_BYTES (10 MB)` bound check in `decodeFrame()` — dual protection at BigInt extended-length and general post-resolution stages. Prevents oversized frame OOM attacks (CWE-789).
- **Hardlink containment**: Added `stat.nlink !== 1` check in `isRegularFileInsideContentDir()` — blocks path traversal via hardlinked files with links outside `CONTENT_DIR`.
- **`escapeHtmlText()` extraction**: Extracted inline `escHtml` closure into a reusable named function for consistent HTML escaping across the codebase.
- **URL parsing refactor**: Extracted `pathnameOf()` and `queryKey()` helpers; refactored `handleRequest()` to use them, reducing duplicate inline URL logic.

### Changed
- Refactored MCP server skill loading into `SkillsManager`, with map-based lookups and generic error masking for skill content reads.
- Updated package metadata, README, security notes, and verification logs for v6.0.2.
- Added `.superpowers/` to `.gitignore` for generated Superpowers runtime workspace files.
- `subagent-driven-development/SKILL.md`: Added `plan-mandated` review guidance for plan conflict adjudication.
- `writing-skills/SKILL.md`: Strengthened prohibition vs. recipe guidance with empirical evidence from wording tests.
- `test-driven-development/SKILL.md`: Fixed table formatting for readability.
- `writing-skills/anthropic-best-practices.md`: Updated image CDN URLs.
- `skills/brainstorming/scripts/helper.js`: Added 4 clarifying inline comments to align with upstream documentation. DOM-safe `showTombstone()` preserved (no `innerHTML` regression).

### Fixed
- Synced `package-lock.json` root version with `package.json`.
- Replaced repository documentation links that used local `file:///Users/...` paths with portable relative links.
- Improved Windows helper parity for encoding, pid files, package inclusion, and companion state-file permissions.
- **`review-package` path resolution**: Fixed `sdd-workspace` invocation to use absolute path (`$(cd "$(dirname "$0")" && pwd)`) instead of relative path, fixing failures when invoked from a different working directory.

### Removed
- `walkthrough.md` — obsolete v5.1.0 upgrade guide.

## [6.0.0] - 2026-07-04

### Major
- **Upstream Sync with obra/superpowers v6.1.1**: Synchronized upstream improvements across all skills.

### Changed
- **subagent-driven-development Redesign**: Consolidated two-stage review (spec → code quality) into a single "task reviewer" sub-agent. Added whole-branch final review at completion. Added Pre-Flight Plan Review for conflict detection before execution begins. Added Model Selection Guidance for cost-optimized sub-agent dispatch.
- **using-superpowers Simplified**: Removed platform-specific sections and Graphviz diagram. Added per-platform reference files (`antigravity-tools.md`, `pi-tools.md`) and updated `codex-tools.md` for cleaner multi-environment support.
- **brainstorming Visual Companion**: Changed to just-in-time offering — no longer offered upfront, only when a visual question actually arises.
- **Type Safety**: Fixed `Record<string,string>` cast in `src/server.ts` with proper `typeof` guard for the `skill_name` parameter.
- **Code Quality**: Replaced remaining `innerHTML` usage with safe DOM methods. Removed redundant checks, verbose comments, and inlined single-use helpers.

### Added
- `skills/subagent-driven-development/task-reviewer-prompt.md` — consolidated reviewer prompt replacing separate spec and code-quality prompts.
- `skills/subagent-driven-development/scripts/review-package` — script for packaging review context.
- `skills/subagent-driven-development/scripts/sdd-workspace` — subagent workspace setup.
- `skills/subagent-driven-development/scripts/task-brief` — task briefing script.
- `skills/using-superpowers/references/antigravity-tools.md` — Antigravity CLI tool mapping.
- `skills/using-superpowers/references/pi-tools.md` — Pi CLI tool mapping.
- `.pi-subagents/` to `.gitignore`.

### Removed
- `skills/subagent-driven-development/spec-reviewer-prompt.md` (consolidated into task-reviewer).
- `skills/subagent-driven-development/code-quality-reviewer-prompt.md` (consolidated into task-reviewer).

## [5.1.2] - 2026-06-20

### Security
- Upgraded `hono` from `4.12.23` to `4.12.26` to address 5 high/medium severity advisories including CORS origin reflection, Lambda body-limit bypass, and Set-Cookie header merging.

### Changed
- Resolved all outstanding Dependabot alerts — 37 total advisories now fully patched.

## [5.1.1] - 2026-06-15

### Security
- Fixed DOM XSS vulnerability (DOM text reinterpreted as HTML) in `skills/brainstorming/scripts/helper.js` by replacing direct `innerHTML` usage with safe `textContent` + DOM creation methods.
- Upgraded `path-to-regexp` to version `8.4.2` to resolve high-severity Regular Expression Denial of Service (ReDoS) vulnerability.
- Updated `.gitignore` to prevent committing sensitive environment and private key files.
- Completed full-scale project security audit and updated `tests/security_audit_report.md` with new findings.

### Changed
- Upgraded devDependencies `esbuild` from `0.25.12` to `0.28.1`.

## [5.1.0] - 2026-06-11

### Added
- Added standard MCP protocol initialization response metadata matching `v5.1.0` server capabilities.

### Changed
- **Inline Self-Review**: Replaced heavyweight subagent review loops (Spec Review, Plan Review) in `brainstorming` and `writing-plans` with lightweight inline self-review checklists, reducing execution time overhead.
- **Git Worktree Redesign**: Rewrote `using-git-worktrees` and `finishing-a-development-branch` with a `detect-and-defer` mechanism, prioritizing native AI editor tools (such as Claude Code's `EnterWorktree`) and safely falling back to git CLI commands.
- **Token Footprint Optimization**: Removed obsolete `Integration` sections from all skills, reducing prompt token usage during agent execution.
- **Agent Consolidation**: Merged the independent `code-reviewer` agent directly into `requesting-code-review` skill templates.

### Removed
- Removed legacy slash commands (`/brainstorm`, `/execute-plan`, `/write-plan`) in favor of standard MCP tool invocation.
