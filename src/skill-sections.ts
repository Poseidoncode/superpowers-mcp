// Skill body splitting for section-wise loading, kept free of server side effects
// so it can be unit-tested.
import { guideSlug } from "./guide-sections.js";

export interface SkillSection {
    slug: string;
    title: string;
    body: string;
}

/** Slug of the text before the first `##` heading (title line, intro, overview). */
export const PREAMBLE_SLUG = "preamble";

/**
 * Splits a skill body into top-level sections. Every `##` heading starts a section
 * that runs to the next `##` heading, so `###` subsections stay with their parent.
 * Text before the first `##` becomes the "preamble" section. Headings inside fenced
 * code blocks are ignored. Concatenating all section bodies with blank lines gives
 * back the skill (modulo whitespace), so no content is unreachable.
 */
export function parseSkillSections(markdown: string): SkillSection[] {
    const sections: SkillSection[] = [];
    const used = new Set<string>([PREAMBLE_SLUG]);
    let current: { slug: string; title: string; lines: string[] } = { slug: PREAMBLE_SLUG, title: "Preamble", lines: [] };
    let inFence = false;

    const flush = (): void => {
        const body = current.lines.join("\n").trim();
        if (body !== "") {
            sections.push({ slug: current.slug, title: current.title, body });
        }
    };

    for (const line of markdown.split("\n")) {
        if (/^\s*```/.test(line)) {
            inFence = !inFence;
        }
        const heading = !inFence ? /^##\s+(.+?)\s*$/.exec(line) : null;
        if (heading) {
            flush();
            const base = guideSlug(heading[1]) || "section";
            let slug = base;
            for (let n = 2; used.has(slug); n++) {
                slug = `${base}-${n}`;
            }
            used.add(slug);
            current = { slug, title: heading[1], lines: [line] };
        } else {
            current.lines.push(line);
        }
    }
    flush();
    return sections;
}

/** Renders the section outline, with sizes so the caller can budget what to load. */
export function renderSkillOutline(skillName: string, sections: SkillSection[], totalChars: number): string {
    const rows = sections.map((s) => `- \`${s.slug}\` — ${s.title} (${s.body.length} chars)`).join("\n");
    return (
        `# Skill: ${skillName} — outline\n\n` +
        `Full skill: ${totalChars} chars. Load only what the current step needs with ` +
        `\`read_skill\` using skill_name "${skillName}" and section "<slug>" (comma-separate several slugs). ` +
        `Omit section to read everything.\n\n${rows}`
    );
}

/**
 * Resolves a comma-separated list of section selectors (slug or exact title,
 * case-insensitive) to sections, in the order requested. Returns the unknown
 * selectors too so the caller can report them.
 */
export function selectSkillSections(
    sections: SkillSection[],
    selector: string
): { found: SkillSection[]; missing: string[] } {
    const found: SkillSection[] = [];
    const missing: string[] = [];
    for (const raw of selector.split(",")) {
        const want = raw.trim().toLowerCase();
        if (want === "") continue;
        const hit = sections.find((s) => s.slug === want || s.title.toLowerCase() === want || s.slug === guideSlug(want));
        if (!hit) {
            missing.push(raw.trim());
        } else if (!found.includes(hit)) {
            found.push(hit);
        }
    }
    return { found, missing };
}
