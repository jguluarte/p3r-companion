import { beforeEach, describe, expect, test } from "vitest";

import { STAT } from "@constants";
import { jackFrost } from "@js/persona/test/fixtures.js";
import { PersonaCopy } from "@js/persona/copy.svelte.js";

test("a copy's stats change without changing the copy it's made from", () => {
    const copy = new PersonaCopy(jackFrost);
    const draft = new PersonaCopy(copy);

    draft.stats.set(STAT.magic, 20);

    expect(copy.stats.get(STAT.magic)).toBe(9);
});

describe("a copy matches its Persona", () => {
    let copy;

    beforeEach(() => (copy = new PersonaCopy(jackFrost)));

    test("until it's changed", () => {
        expect(copy.matches(jackFrost)).toBe(true);
    });

    test("unless its level is different", () => {
        copy.level = 9;

        expect(copy.matches(jackFrost)).toBe(false);
    });

    test("unless one of its stats is different", () => {
        copy.stats.set(STAT.magic, 20);

        expect(copy.matches(jackFrost)).toBe(false);
    });
});
