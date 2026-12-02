# Superpowers MCP: Skill Compositions & Workflow Pipelines

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **Source of truth:** this English document is canonical. Update it first when skill behavior changes, then sync the translations.


## 1. Choose a Workflow

These prompts are **interactive workflow launchers**, not server-side automation. Selecting one adds structured instructions to the conversation; the host agent must have file, terminal, and Git access and must call `read_skill` for each stage. The workflow pauses whenever a skill requires design approval, plan review, or a branch-finishing choice.

| Goal | MCP Prompt | What It Does |
| :--- | :--- | :--- |
| Build a new feature | `feature-pipeline` | Starts the complete interactive feature workflow. |
| Investigate and fix a complex bug | `structured-debug` | Starts the structured debugging workflow. |
| Plan a large refactor or migration | `skill-composition` with a refactor scenario | Recommends Pipeline 3; there is no dedicated launcher prompt yet. |
| Stabilize a legacy codebase | `skill-composition` with a legacy scenario | Recommends Pipeline 4; there is no dedicated launcher prompt yet. |
| Fix a small, well-understood bug | `skill-composition` with a scenario such as "quick fix: ..." | Recommends Pipeline 5 (Quick Fix) on an explicit small/quick signal; a plain "fix a bug" scenario still recommends Pipeline 2. There is no dedicated launcher prompt. |

The portable invocation method is your client's **MCP Prompts menu**. Slash-command names vary by client and may include the configured MCP server name. Merely mentioning a prompt name in ordinary chat does not guarantee that the client will retrieve that MCP prompt.

The same guide is exposed to MCP clients as `guide://superpowers/skill-compositions`.

### Pick by Task Size

Start with the lightest pipeline that covers the risk, and escalate when the evidence says so.

| Situation | Use |
| :--- | :--- |
| Typo, comment, or docs-only edit with no behavior change | No pipeline: make the edit, then run `verification-before-completion` if a check exists. |
| One reproducible bug, suspected area is known | Pipeline 5 (Quick Fix) |
| Several failures, flaky tests, unknown cause, or a production incident | Pipeline 2 |
| New feature or module | Pipeline 1 |
| Restructure that must preserve behavior | Pipeline 3 (run Pipeline 4 first when the area has no tests) |
| Untested or inconsistent legacy code | Pipeline 4 |

**Escalation rules:**
- Pipeline 5 becomes Pipeline 2 when the root cause is still unknown after the first hypothesis fails, or when `systematic-debugging` reaches three failed fixes and tells you to question the architecture.
- Pipeline 5 becomes Pipeline 1 when the fix turns out to need new behavior or an interface change.
- Pipeline 4 feeds Pipeline 3: once characterization tests pin the current behavior, the refactor can proceed with a real safety net.

### Prerequisites

- Run in an agent session with access to the target repository, files, terminal, and Git.
- Worktree creation requires a Git repository and permission to create branches and directories.
- `subagent-driven-development` requires host-provided multi-agent tools. When unavailable, `feature-pipeline` uses `executing-plans` as its inline fallback.
- Pushes, pull requests, merges, and destructive cleanup remain explicit user decisions.

## 2. Why Skill Compositions Matter

The 15 core skills in `superpowers-mcp` span the entire software development lifecycle (SDLC): from requirements discovery, architecture planning, isolated workspace setup, test-driven development (TDD), and systematic debugging, to full verification, code review, and branch integration.

While each atomic skill acts as a precision engineering tool, production-grade development requires **workflow orchestration**. Skill compositions transform ad-hoc AI interactions into disciplined, reproducible, and safety-guarded engineering pipelines.

---

## 3. Core Architectural Principles

When composing skills, always enforce these five safety mechanisms:

1. **Isolation First (via Git Worktrees)**: Whenever coordinating multiple subagents or debugging independent hypotheses in parallel, always use `superpowers:using-git-worktrees` to avoid filesystem race conditions and workspace pollution.
2. **Test-Driven by Default (TDD)**: No code modifications should occur without a failing test first (Red-Green-Refactor cycle) to guarantee regression safety.
3. **Dual-Layer Review Gates**: Never skip task-level spec compliance checks or feature-level branch reviews (`requesting-code-review` / `receiving-code-review`).
4. **Full Verification Before Completion**: Run the entire project test suite, type-checker, and linter (`verification-before-completion`) before claiming done or merging branches.
5. **Remote-Safety Boundary (Local Commits Only)**: Keep commits local — no push/pull/fetch unless the plan or your human partner says so. Branch from a shared ref with `--no-track` (or `--unset-upstream` before the first commit) so a feature branch never tracks a shared branch, and never rewrite a shared branch (`git revert` is the only remedy you apply yourself).

---

## 4. Five Standard Workflow Pipelines

### Pipeline 1: End-to-End Feature Development
**Ideal for:** Building new features, major modules, or core subsystem enhancements.

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| Step | Skill | Responsibility & Deliverable |
| :--- | :--- | :--- |
| **1. Requirements & Design** | `brainstorming` | Clarify intent, constraints, architecture decisions, and edge cases; confirm shared understanding, run the planning-handoff review, and output the Design Spec. |
| **2. Plan Construction** | `writing-plans` | Decompose Spec into bite-sized, testable tasks annotated with Recommended Skills. |
| **3. Workspace Isolation** | `using-git-worktrees` | Create an isolated Git worktree to protect the main branch and active work. |
| **4. Task Execution** | `subagent-driven-development` or `executing-plans` | Use fresh subagents when the host supports them; otherwise execute inline. Load `test-driven-development` for implementation tasks and enforce Red ➔ Green ➔ Refactor. |
| **5. Full Suite Verification** | `verification-before-completion` | Execute the full test suite, linter, and type checks to ensure zero regressions; when there is no test command, re-open the artifact and account for every part of the request. |
| **6. Adversarial Review** | `requesting-code-review` | Assemble review package and perform comprehensive code & architecture reviews. |
| **7. Branch Finalization** | `finishing-a-development-branch` | Export deferred findings (PR checklist or committed follow-ups file), then present the available merge/PR/keep choices and perform only the option the user selects. |

---

### Pipeline 2: Structured Troubleshooting & Multi-failure Debugging
**Ideal for:** Complex bugs, flaky tests, multiple test failures, or production incidents.

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`**: Investigate root causes and break failures into distinct, testable hypotheses.
2. **`using-git-worktrees`**: Provision isolated worktrees for parallel investigations to prevent test interference.
3. **`dispatching-parallel-agents`**: Dispatch concurrent subagents to validate or invalidate individual hypotheses.
4. **`test-driven-development`**: Write minimal failing reproduction tests before applying targeted bugfixes.
5. **`verification-before-completion`**: Validate that all repository tests pass with clean outputs.
6. **`requesting-code-review`** (and `receiving-code-review`): Review the fix delta, ensure defensive regression test coverage, and resolve review findings.
7. **`finishing-a-development-branch`**: Merge the bugfix branch, remove temporary worktrees, and clean up workspace.

---

### Pipeline 3: Large Refactoring & System Migration
**Ideal for:** Architectural refactors, framework migrations, or service decoupling.

```mermaid
flowchart LR
    R1[brainstorming] --> R2["writing-plans (skeleton-first)"]
    R2 --> R3[using-git-worktrees]
    R3 --> R4["test-driven-development (characterization)"]
    R4 --> R5[subagent-driven-development]
    R5 --> R6[verification-before-completion]
    R6 --> R7[requesting-code-review]
    R7 --> R8[finishing-a-development-branch]
```

1. **`brainstorming`**: Define interface contracts, transition strategies, and parity validation criteria.
2. **`writing-plans` (Skeleton-First Mode)**: Design the thinnest end-to-end slice across all subsystems first.
3. **`using-git-worktrees`**: Establish dedicated long-lived migration worktrees.
4. **`test-driven-development` (characterization guard)**: Before touching the code being refactored, pin its current behavior with characterization tests that pass against the unmodified code. Put these in the plan as the first tasks, so every later refactoring task is checked against them. If the area already has trustworthy coverage, skip writing new tests and record the passing suite as the baseline instead. When the area has little or no coverage, run Pipeline 4 first.
5. **`subagent-driven-development`**: Execute phased refactoring tasks with mandatory per-task review gates. A characterization test that turns red means behavior changed: stop and decide whether the change is intended before editing the test.
6. **`verification-before-completion`** + **`requesting-code-review`**: Full regression verification and architectural review.
7. **`finishing-a-development-branch`**: Merge migration branch, clean up worktrees, and finalize delivery.

---

### Pipeline 4: Legacy Codebase Safety Net
**Ideal for:** Legacy codebases lacking automated test coverage or consistent patterns.

```mermaid
flowchart LR
    L1[brainstorming] --> L2[writing-plans]
    L2 --> L3[using-git-worktrees]
    L3 --> L4["test-driven-development (characterization)"]
    L4 --> L5[systematic-debugging]
    L5 --> L6[verification-before-completion]
    L6 --> L7[requesting-code-review]
    L7 --> L8[finishing-a-development-branch]
```

1. **`brainstorming`**: Identify critical business paths and high-risk modules.
2. **`writing-plans`**: Create a roadmap for adding characterization and boundary tests.
3. **`using-git-worktrees`**: Work in an isolated worktree so the new tests and any defect fixes stay off the main branch until reviewed.
4. **`test-driven-development`**: Author golden-master and regression tests against existing behaviors using the TDD characterization guard (mutate, verify failure, restore via VCS, stay green).
5. **`systematic-debugging`**: Root-cause hidden defects surfaced while establishing test baselines.
6. **`verification-before-completion`**: Solidify automated CI test barriers.
7. **`requesting-code-review`**: Review the added tests as the deliverable: do they pin real behavior rather than implementation details, and is every fixed defect covered by a test that fails without the fix?
8. **`finishing-a-development-branch`**: Present the merge/PR/keep choices and clean up the worktree. If a refactor is next, continue into Pipeline 3 from the finished baseline.

---

### Pipeline 5: Quick Fix
**Ideal for:** A single reproducible bug in a known area, where a full worktree, multi-agent dispatch, and branch ceremony would cost more than the fix.

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`**: Reproduce the failure and confirm the root cause before changing anything. Do not skip this because the fix looks obvious.
2. **`test-driven-development`**: Write one failing test that reproduces the bug, make the smallest change that turns it green, then refactor only if needed.
3. **`verification-before-completion`**: Run the full test suite, type checks, and linter, not just the new test.

**Stay in this pipeline only while all of these hold:** one suspected root cause, no interface or behavior change beyond the bug, and no parallel investigations. Otherwise escalate as described in "Pick by Task Size". Commits stay local, and any push, PR, or merge remains an explicit user decision, as in every other pipeline.

---

### Meta Skill: Session Forensics

Outside the five pipelines, **`diagnosing-superpowers`** reconstructs what went wrong in a past session from its on-disk transcripts: intake interview, session discovery, parallel analyst reports with cited evidence, then an optional scrubbed bundle or GitHub issue draft. Reach for it when a session ignored the plan, repeated work, or produced a result nobody can explain — and when the finding belongs upstream, it drafts the maintainer report too. The MCP server only serves the skill content; the agent reads the host's transcript files with its own tools, so no transcript ever crosses the server boundary.

---

## 5. Plan-Driven Skill Metadata Schema

In plans generated by `writing-plans`, specify recommended skills for each task:

```markdown
### Task 1: Implement Token Authentication Middleware

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. Write failing test for expired and invalid signatures (FAIL) — verify with: `npm test`
- [ ] 2. Implement minimal signature verification (PASS) — verify with: `npm test`
- [ ] 3. Refactor with strict type safety — verify with: `npx tsc --noEmit`
```

### Controller-to-Subagent Dispatch Protocol
When the controller agent dispatches a task subagent:
1. The controller reads the `Recommended Skill` specified in the plan task.
2. The controller injects instructions or guides the subagent to load that skill via `read_skill(skill_name)`.
3. The subagent executes under the strict methodology of that skill (e.g., Red-Green-Refactor).

---

## 6. Native MCP Prompts Reference

`superpowers-mcp` provides native, ready-to-use MCP prompts across IDEs (Cursor, Antigravity, VS Code, Devin Desktop):

| MCP Prompt | Arguments | Purpose |
| :--- | :--- | :--- |
| **`feature-pipeline`** | required `feature_name`, optional `requirements` | Interactive launcher for end-to-end feature development. |
| **`structured-debug`** | `issue_description`, `failing_tests` | Interactive launcher for systematic debugging and optional multi-agent investigation. |
| **`skill-composition`** | `scenario` | Dynamic skill composition recommender for feature, debug, refactor, or legacy tasks. |
| **`session-start`** | - | Injects foundational Superpowers context and skill invocation rules. |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | SDD task implementer subagent prompt template. |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | SDD per-task spec & quality reviewer prompt template. |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | SDD fix-round scoped re-reviewer prompt template. |
| **`builder-check`** | `design_file, domain` | Fresh-eyes builder check prompt: a builder reads the approved design and lists what they'd still need to ask. |
| **`plan-reviewer`** | `plan_file`, `spec_file` | Adversarial implementation plan reviewer prompt template. |

---

## 7. Practical Usage Guide

With `superpowers-mcp` installed, start from a native MCP prompt and let its instructions load the required skills.

### Method A: MCP Prompts Menu (Recommended)
In a client that supports MCP prompts:
1. Confirm that the configured `superpowers` MCP server is connected.
2. **New Feature Development**: Select `feature-pipeline` and provide `feature_name` plus optional `requirements`.
3. **Troubleshooting & Bugfixes**: Select `structured-debug` and paste the error logs or failing test names.
4. **Custom / Architecture Tasks**: Select `skill-composition` to let the AI recommend the best pipeline for your scenario.

Your client may also expose a namespaced slash command. Consult its prompt picker for the exact syntax rather than assuming `/feature-pipeline` is portable.

### Method B: Natural-Language Fallback
You may ask the agent to follow a named workflow, but this does not guarantee that the client retrieves the native MCP prompt. For deterministic use, select it from the MCP Prompts menu.
- *"Please follow the `feature-pipeline` to build [Feature Name]."*
- *"Run the `structured-debug` workflow on this error: [Paste error / trace]."*
- *"Apply the Refactoring Pipeline from `docs/skill-compositions.md` to refactor [Module]."*

### 💬 Interactive Step-by-Step Walkthrough Example:
```text
[You]: (Selects the `feature-pipeline` MCP prompt and enters "coupon code checkout system".)
  ↓
[AI]: (Loads brainstorming with `read_skill`) "Understood. Does the coupon have an expiry date, and can it stack with site-wide sales?"
  ↓
[You]: "It has an expiry date, and it cannot stack."
  ↓
[AI]: (After design approval, loads `writing-plans`) "Created implementation plan at docs/superpowers/plans/... Please review."
  ↓
[You]: "Looks good, proceed."
  ↓
[AI]: (Creates or verifies a worktree ➔ uses SDD or the inline fallback ➔ implements via TDD ➔ verifies ➔ reviews ➔ presents branch-finishing choices)
  ↓
[AI]: "All tasks and full test suite passed (100%). Code review clean. Branch ready for merge!"
```
