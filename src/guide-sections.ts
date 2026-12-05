// Composition guide parsing, kept free of server side effects so it can be unit-tested.

export function guideSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/^\d+\.\s*/, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/**
 * Splits the guide into addressable sections. Every heading ("##" or "###") starts a
 * section that runs to the next heading, so sections never overlap. Headings inside
 * fenced code blocks are ignored. Each row of the "Scenario Recipes" tables becomes a
 * "recipe-<name>" section of its own, because recipes are the bulk of the guide and
 * are normally needed one at a time.
 */
export function parseGuideSections(markdown: string): Map<string, { title: string; body: string }> {
    const sections = new Map<string, { title: string; body: string }>();
    const used = new Set<string>();
    const uniqueSlug = (base: string): string => {
        let slug = base || "section";
        for (let n = 2; used.has(slug); n++) {
            slug = `${base}-${n}`;
        }
        used.add(slug);
        return slug;
    };

    let current: { slug: string; title: string; lines: string[] } | null = null;
    let inFence = false;
    const flush = (): void => {
        if (!current) {
            return;
        }
        // Drop trailing blank / `---` separator lines. Done line-by-line instead of with a
        // regex: the nested-quantifier form was flagged as a ReDoS (js/redos).
        const lines = current.lines.slice();
        while (lines.length > 1 && ["", "---"].includes(lines[lines.length - 1].trim())) {
            lines.pop();
        }
        const body = lines.join("\n").trim();
        sections.set(current.slug, { title: current.title, body });
        current = null;
    };

    for (const line of markdown.split("\n")) {
        if (/^\s*```/.test(line)) {
            inFence = !inFence;
        }
        const heading = !inFence ? /^(#{2,3})\s+(.+?)\s*$/.exec(line) : null;
        if (heading) {
            flush();
            const title = heading[2];
            current = { slug: uniqueSlug(guideSlug(title)), title, lines: [line] };
        } else if (current) {
            current.lines.push(line);
        }
    }
    flush();

    const recipes = sections.get("scenario-recipes");
    if (recipes) {
        let tableHeader: string[] = [];
        for (const line of recipes.body.split("\n")) {
            if (/^\|\s*Recipe\s*\|/.test(line)) {
                tableHeader = [line];
            } else if (/^\|\s*:?-{3,}/.test(line) && tableHeader.length === 1) {
                tableHeader.push(line);
            } else {
                const row = /^\|\s*\*\*(.+?)\*\*\s*\|/.exec(line);
                if (row && tableHeader.length === 2) {
                    const slug = uniqueSlug(`recipe-${guideSlug(row[1])}`);
                    sections.set(slug, { title: `Recipe: ${row[1]}`, body: [...tableHeader, line].join("\n") });
                }
            }
        }
    }
    return sections;
}
