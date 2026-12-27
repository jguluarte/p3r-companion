import { globSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const sources = globSync("src/**/*.{js,svelte,scss}");

const farImport = /(?:from|import|@use)\s*["'](?:\.\.\/){2}[^"']*["']/g;

const farImportsIn = (file) => {
    const statements = readFileSync(file, "utf8").match(farImport) ?? [];

    return statements.map((statement) => `${file}: ${statement}`);
};

describe("imports under src/", () => {
    test("two or more folders up go through an alias", () => {
        const far = sources.flatMap(farImportsIn);

        expect(far, "imports past one folder up").toEqual([]);
    });
});
