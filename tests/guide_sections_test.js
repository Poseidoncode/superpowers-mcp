const assert = require("assert");
const { guideSlug, parseGuideSections } = require("../out/guide-sections.js");

function run() {
    console.log("🧪 Guide section parser tests...\n");

    // guideSlug
    assert.strictEqual(guideSlug("1. Feature Pipeline!"), "feature-pipeline");
    assert.strictEqual(guideSlug("  --Hello, World--  "), "hello-world");

    // Sections split on ## / ###, trailing blank lines and `---` rules are stripped.
    const md = ["# Title", "intro", "## First", "a", "", "---", "", "### Second", "b", "---", ""].join("\n");
    const sections = parseGuideSections(md);
    assert.deepStrictEqual([...sections.keys()], ["first", "second"]);
    assert.strictEqual(sections.get("first").body, "## First\na");
    assert.strictEqual(sections.get("second").body, "### Second\nb");

    // Headings inside fenced code blocks are ignored.
    const fenced = parseGuideSections(["## Real", "```", "## Not a heading", "```"].join("\n"));
    assert.deepStrictEqual([...fenced.keys()], ["real"]);

    // Duplicate headings get unique slugs.
    const dup = parseGuideSections(["## Same", "x", "## Same", "y"].join("\n"));
    assert.deepStrictEqual([...dup.keys()], ["same", "same-2"]);

    // Scenario Recipes rows become their own sections.
    const recipes = parseGuideSections(
        ["## Scenario Recipes", "| Recipe | Steps |", "| --- | --- |", "| **Fix a bug** | a, b |"].join("\n")
    );
    assert.ok(recipes.has("recipe-fix-a-bug"));
    assert.ok(recipes.get("recipe-fix-a-bug").body.includes("| **Fix a bug** |"));

    // Regression for the js/redos alert: many consecutive newlines / whitespace
    // lines used to cause catastrophic regex backtracking in the trailing-trim.
    const hostile = "## Evil\nbody" + "\n".repeat(50000) + " \t".repeat(20000) + "x";
    let start = Date.now();
    parseGuideSections(hostile);
    assert.ok(Date.now() - start < 2000, "hostile newlines input must parse in linear time");

    const hostileTrailing = "## Evil\nbody" + "\n \n---\n".repeat(20000);
    start = Date.now();
    assert.strictEqual(parseGuideSections(hostileTrailing).get("evil").body, "## Evil\nbody");
    assert.ok(Date.now() - start < 2000, "hostile trailing separators must parse in linear time");

    console.log("✅ Guide section parser tests passed");
}

run();
