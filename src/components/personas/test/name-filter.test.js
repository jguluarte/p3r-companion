import { describe, expect, test } from "vitest";

import { pixie, jackFrost } from "@js/persona/test/fixtures.js";

import { NameFilter } from "@components/personas/name-filter.svelte.js";

describe("a name filter", () => {
    test("matches any Persona while it's empty", () => {
        const filter = new NameFilter();

        expect(filter.matchesAny(pixie)).toBe(true);
    });

    test("matches a Persona whose name holds its text", () => {
        const filter = new NameFilter();

        filter.text = "Frost";

        expect(filter.matchesAny(jackFrost)).toBe(true);
    });

    test("doesn't match a Persona whose name lacks its text", () => {
        const filter = new NameFilter();

        filter.text = "Frost";

        expect(filter.matchesAny(pixie)).toBe(false);
    });

    test("ignores case", () => {
        const filter = new NameFilter();

        filter.text = "jACK";

        expect(filter.matchesAny(jackFrost)).toBe(true);
    });

    test("ignores the space a keyboard leaves after a word", () => {
        const filter = new NameFilter();

        filter.text = "Pixie ";

        expect(filter.matchesAny(pixie)).toBe(true);
    });

    test("matches when one of the Personas does", () => {
        const filter = new NameFilter();

        filter.text = "Frost";

        expect(filter.matchesAny(pixie, jackFrost)).toBe(true);
    });
});
