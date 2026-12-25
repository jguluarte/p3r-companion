import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import SaveConflict from "@components/SaveConflict.svelte";

const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

let conflict;
let load;

beforeEach(() => {
    conflict = {
        deviceSave: { last_modified: lastNight },
        accountSave: { last_modified: thisMorning },
    };

    load = vi.fn();
});

afterEach(cleanup);
afterEach(() => vi.clearAllMocks());

describe("a save conflict", () => {
    test("asks which save to load", () => {
        render(SaveConflict, { props: { conflict, load } });

        expect(screen.getAllByText("Pick which save to load")).toHaveLength(1);
    });

    test("shows when the local save was made, on its choice", () => {
        render(SaveConflict, { props: { conflict, load } });

        const time = screen.getByText("Dec 22, 2026, 11:40 PM");
        const choice = screen.getByRole("button", { name: "Local save" });

        expect(time.closest("button")).toBe(choice);
    });

    test("shows when the cloud save was made, on its choice", () => {
        render(SaveConflict, { props: { conflict, load } });

        const time = screen.getByText("Dec 23, 2026, 8:05 AM");
        const choice = screen.getByRole("button", { name: "Cloud save" });

        expect(time.closest("button")).toBe(choice);
    });

    test("loads the local save when it's picked", async () => {
        render(SaveConflict, { props: { conflict, load } });

        const button = screen.getByRole("button", { name: "Local save" });

        await fireEvent.click(button);

        expect(load).toHaveBeenCalledWith(conflict.deviceSave);
    });

    test("loads the cloud save when it's picked", async () => {
        render(SaveConflict, { props: { conflict, load } });

        const button = screen.getByRole("button", { name: "Cloud save" });

        await fireEvent.click(button);

        expect(load).toHaveBeenCalledWith(conflict.accountSave);
    });
});
