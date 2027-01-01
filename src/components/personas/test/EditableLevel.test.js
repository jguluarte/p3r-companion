import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { PersonaCopy } from "@js/persona/copy.svelte.js";
import { jackFrost } from "@js/persona/test/fixtures.js";

import EditableLevel from "@components/personas/EditableLevel.svelte";

const editAtLevel = (level) => {
    const draft = new PersonaCopy({ level });

    render(EditableLevel, { props: { persona: jackFrost, draft } });

    return draft;
};

const getLevel = () => screen.getByRole("textbox", { name: "Level" });
const getLower = () => screen.getByRole("button", { name: "Lower the level" });
const getRaise = () => screen.getByRole("button", { name: "Raise the level" });

const enter = (value) => fireEvent.change(getLevel(), { target: { value } });

afterEach(cleanup);

describe("a draft's level", () => {
    test("goes up by one", async () => {
        const draft = editAtLevel(12);

        await fireEvent.click(getRaise());

        expect(draft.level).toBe(13);
        expect(getLevel().value).toBe("13");
    });

    test("goes down by one", async () => {
        const draft = editAtLevel(12);

        await fireEvent.click(getLower());

        expect(draft.level).toBe(11);
        expect(getLevel().value).toBe("11");
    });

    test("stops at the Persona's own level", () => {
        editAtLevel(jackFrost.level);

        expect(getLower().disabled).toBe(true);
        expect(getRaise().disabled).toBe(false);
    });

    test("stops at 99", () => {
        editAtLevel(99);

        expect(getLower().disabled).toBe(false);
        expect(getRaise().disabled).toBe(true);
    });
});

describe("a draft's level, typed", () => {
    test("replaces the whole number once that's pressed", async () => {
        editAtLevel(12);

        await fireEvent.click(getLevel());

        expect(getLevel().selectionStart).toBe(0);
        expect(getLevel().selectionEnd).toBe(2);
    });

    test("is the number entered", async () => {
        const draft = editAtLevel(12);

        await enter("30");

        expect(draft.level).toBe(30);
    });

    test("is the Persona's own for a number under it", async () => {
        const draft = editAtLevel(12);

        await enter("1");

        expect(draft.level).toBe(8);
        expect(getLevel().value).toBe("8");
    });

    test("is 99 for a number over it", async () => {
        const draft = editAtLevel(12);

        await enter("120");

        expect(draft.level).toBe(99);
        expect(getLevel().value).toBe("99");
    });

    test("stays as it was with no number entered", async () => {
        const draft = editAtLevel(12);

        await enter("");

        expect(draft.level).toBe(12);
        expect(getLevel().value).toBe("12");
    });
});
