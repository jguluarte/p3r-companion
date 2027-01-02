import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import SaveConflict from "@components/SaveConflict.svelte";

const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

let conflict;
let resolve;

beforeEach(() => {
    conflict = {
        local: { player_level: 8, last_modified: lastNight },
        cloud: { player_level: 9, last_modified: thisMorning },
    };

    resolve = vi.fn();
});

afterEach(cleanup);
afterEach(() => vi.clearAllMocks());

describe("a save conflict", () => {
    test("asks which level the player is", () => {
        render(SaveConflict, { props: { conflict, resolve } });

        expect(screen.getAllByText("Which level are you?")).toHaveLength(1);
    });

    test("shows when the local save was made", () => {
        const line = "Last local save: Dec 22, 2026, 11:40 PM";

        render(SaveConflict, { props: { conflict, resolve } });

        const time = screen.getByText("Dec 22, 2026, 11:40 PM");

        expect(time.parentElement.textContent).toBe(line);
    });

    test("shows when the cloud save was made", () => {
        const line = "Last cloud save: Dec 23, 2026, 8:05 AM";

        render(SaveConflict, { props: { conflict, resolve } });

        const time = screen.getByText("Dec 23, 2026, 8:05 AM");

        expect(time.parentElement.textContent).toBe(line);
    });

    test("answers with the local save's level", async () => {
        render(SaveConflict, { props: { conflict, resolve } });

        const button = screen.getByRole("button", { name: "Level 8" });

        await fireEvent.click(button);

        expect(resolve).toHaveBeenCalledWith(8);
    });

    test("answers with the cloud save's level", async () => {
        render(SaveConflict, { props: { conflict, resolve } });

        const button = screen.getByRole("button", { name: "Level 9" });

        await fireEvent.click(button);

        expect(resolve).toHaveBeenCalledWith(9);
    });
});
