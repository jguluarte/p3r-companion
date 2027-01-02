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

describe("a copy is edited", () => {
    let copy;

    beforeEach(() => (copy = new PersonaCopy(jackFrost)));

    test("only once it's changed", () => {
        expect(copy.isEdited(jackFrost)).toBe(false);
    });

    test("when its level isn't the Persona's own", () => {
        copy.level = 9;

        expect(copy.isEdited(jackFrost)).toBe(true);
    });

    test("when one of its stats isn't the Persona's own", () => {
        copy.stats.set(STAT.magic, 20);

        expect(copy.isEdited(jackFrost)).toBe(true);
    });
});
