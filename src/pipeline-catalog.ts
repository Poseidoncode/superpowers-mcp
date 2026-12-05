// Single source for the pipeline summaries shown by the skill-composition prompt.
// The long-form guide is docs/skill-compositions.md; tests/pipeline_catalog_test.js
// keeps these entries in sync with it and with the skills directory.

export interface CatalogPipeline {
    number: number;
    name: string;
    /** Section slug in docs/skill-compositions.md. */
    slug: string;
    /** Skill chain, rendered as-is in the prompt. */
    chain: string;
}

export const PIPELINE_CATALOG: CatalogPipeline[] = [
    {
        number: 1,
        name: "New Feature Development",
        slug: "pipeline-1-end-to-end-feature-development",
        chain:
            '`brainstorming` ➔ `writing-plans` ➔ `using-git-worktrees` ➔ `subagent-driven-development` (TDD) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`',
    },
    {
        number: 2,
        name: "Structured Debugging & Multi-failure Troubleshooting",
        slug: "pipeline-2-structured-troubleshooting-multi-failure-debugging",
        chain:
            '`systematic-debugging` ➔ `using-git-worktrees` ➔ `dispatching-parallel-agents` ➔ `test-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`',
    },
    {
        number: 3,
        name: "Large Refactoring & System Migration",
        slug: "pipeline-3-large-refactoring-system-migration",
        chain:
            '`brainstorming` ➔ `writing-plans` (skeleton-first) ➔ `using-git-worktrees` ➔ `test-driven-development` (characterization tests first) ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`',
    },
    {
        number: 4,
        name: "Legacy Codebase Safety Net",
        slug: "pipeline-4-legacy-codebase-safety-net",
        chain:
            '`brainstorming` ➔ `writing-plans` ➔ `using-git-worktrees` ➔ `test-driven-development` (characterization tests) ➔ `systematic-debugging` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`',
    },
    {
        number: 5,
        name: "Quick Fix (single reproducible bug in a known area)",
        slug: "pipeline-5-quick-fix",
        chain:
            '`systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion` (loop back to debugging on regression; escalate to Pipeline 2 if the root cause stays unknown or three fixes fail)',
    },
];

export const RECIPES_LINE =
    "Scenario recipes (lighter variants; details in the guide resource): Performance Optimization, Review Feedback Response, Dependency or Runtime Upgrade, Production Hotfix, Spike / Prototype, Resume Interrupted Work, plus recipes for frontend/UI, data/ML, infra/config, security fixes, docs/research, and skill authoring.";

/**
 * Renders the pipeline list. With no confident route every chain is shown, because the
 * caller has to choose. Once a pipeline was routed only its chain is shown and the rest
 * shrink to one line each (the guide section holds the detail), which is most of the
 * prompt's size.
 */
export function renderPipelineList(selectedSlug?: string): string {
    const known = PIPELINE_CATALOG.some((p) => p.slug === selectedSlug);
    const showAll = selectedSlug === undefined;
    return PIPELINE_CATALOG.map((p) => {
        const head = `${p.number}. **${p.name}:**`;
        if (showAll || (known && p.slug === selectedSlug)) {
            return `${head}\n   ${p.chain}`;
        }
        return `${head} (chain: guide section \`${p.slug}\`)`;
    }).join(showAll || known ? "\n\n" : "\n");
}
