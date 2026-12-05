---
name: using-superpowers
description: Use when starting any conversation - triages the task (answer directly, one skill, or full pipeline) and establishes how to find and load skills
---

<SUBAGENT-STOP>
If you were dispatched as a subagent to execute a specific task, ignore this skill.
</SUBAGENT-STOP>

<EXTREMELY-IMPORTANT>
If a skill clearly applies to a non-trivial task, you ABSOLUTELY MUST invoke it and follow it. You cannot rationalize your way out of this. "Non-trivial" is decided by the Triage below, not by how confident you feel.
</EXTREMELY-IMPORTANT>

## Triage (do this first, it costs one sentence)

| Tier | Task looks like | Do this |
|------|-----------------|---------|
| **0 — answer directly** | A question about code or concepts; an explicit one-step edit (typo, rename, one-line change, a command the user spelled out); a step inside a skill you are already following | No skill. Answer or act. |
| **1 — one skill** | A bounded task with a matching skill (a bug, a test to add, a review to request, a branch to finish) | Invoke that skill. Load the outline first (`read_skill` with section "outline") and read only the sections the current step needs. |
| **2 — pipeline** | New feature, multi-file change, refactor, or anything where you would otherwise start designing | Brainstorming first, then the matching pipeline below. Load each skill when its stage starts, not all up front. |

When unsure between two tiers, take the higher one. Never reload a skill you already loaded in this conversation unless the context was compacted since.

## The Rule

For Tier 1 and 2, **invoke the skill BEFORE acting** — before exploring the codebase or editing files. A clarifying question needed to pick the tier or skill may come first; the skill's own questions come after. If it turns out wrong for the situation, you don't have to use it.

**Before entering plan mode:** if you haven't already brainstormed, invoke the brainstorming skill first.

Then announce "Using [skill] to [purpose]" and follow the skill exactly. If it has a checklist, create a todo per item.

## Skill Priority

When multiple skills apply, process skills come first — they set the approach, then implementation skills (frontend-design, etc.) carry it out. Brainstorming and systematic-debugging are Superpowers' most common process skills, but the rule holds for any of them.

- "Let's build X" → superpowers:brainstorming first, then implementation skills.
- "Fix this bug" → superpowers:systematic-debugging first, then domain skills.

## Skill Compositions & Pipelines

Complex engineering workflows chain multiple skills end-to-end. Do not guess the chain: get it from the `skill-composition` prompt (pass a `scenario`; it returns the matching pipeline) or read one section of the MCP resource `guide://superpowers/skill-compositions` (`/index` lists them). Rough mapping: new feature → Feature Pipeline; bug → Troubleshooting Pipeline; restructuring → Refactoring Pipeline.


## Red Flags

These thoughts mean STOP—you're rationalizing:

| Thought | Reality |
|---------|---------|
| "This is a Tier 0 question, but it will change code" | Then it is not Tier 0. Re-triage. |
| "I need more context first" | Reading code is action. For Tier 1-2, invoke the skill first; it tells you what to look at. |
| "Let me explore the codebase first" | Skills tell you HOW to explore. Check first. |
| "I can check git/files quickly" | Files lack conversation context. Check for skills. |
| "Let me gather information first" | Skills tell you HOW to gather information. |
| "This doesn't need a formal skill" | Re-check the Triage table. If it is Tier 1-2, it does. |
| "I remember this skill" | Skills evolve. Read current version. |
| "This doesn't count as a task" | Edits beyond one explicit step are Tier 1-2. |
| "The skill is overkill" | Only Tier 0 is exempt. If you are guessing, take the higher tier. |
| "I'll just do this one thing first" | Check BEFORE doing anything. |
| "This feels productive" | Undisciplined action wastes time. Skills prevent this. |
| "I know what that means" | Knowing the concept ≠ using the skill. Invoke it. |

## Platform Adaptation

If your harness appears here, read its reference file for special instructions:

- Claude Code: `references/claude-code-tools.md`
- Codex: `references/codex-tools.md`
- Pi: `references/pi-tools.md`
- Antigravity: `references/antigravity-tools.md`
- Hermes Agent: `references/hermes-tools.md`
- Muse: `references/muse-tools.md`
- Devin CLI: `references/devin-tools.md`
- OpenCode: `references/opencode-tools.md`

## User Instructions

User instructions (CLAUDE.md, AGENTS.md, GEMINI.md, etc, direct requests) take precedence over skills, which in turn override default behavior. Only skip skill workflows or instructions when your human partner has explicitly told you to.
