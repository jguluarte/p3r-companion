import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import SaveConflict from "@components/SaveConflict.svelte";

const navigation = vi.hoisted(() => ({ invalidateAll: vi.fn() }));

vi.mock("$app/navigation", () => navigation);

const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

let conflict;

beforeEach(() => {
    conflict = {
        deviceSave: { savedAt: lastNight },
        accountSave: { savedAt: thisMorning },
        resolve: vi.fn(),
    };
});

afterEach(cleanup);
afterEach(() => vi.clearAllMocks());

describe("a save conflict", () => {
    test("shows when the local save was made", () => {
        const line = "Last local save: Dec 22, 2026, 11:40 PM";

        render(SaveConflict, { props: { conflict } });

        const time = screen.getByText("Dec 22, 2026, 11:40 PM");

        expect(time.parentElement.textContent).toBe(line);
    });

    test("shows when the cloud save was made", () => {
        const line = "Last cloud save: Dec 23, 2026, 8:05 AM";

        render(SaveConflict, { props: { conflict } });

        const time = screen.getByText("Dec 23, 2026, 8:05 AM");

        expect(time.parentElement.textContent).toBe(line);
    });

    test("says when a save's time wasn't recorded", () => {
        const line = "Last local save: time not recorded";

        conflict.deviceSave = {};
        render(SaveConflict, { props: { conflict } });

        expect(screen.getAllByText(line)).toHaveLength(1);
    });

    test("loads the local save when it's picked", async () => {
        render(SaveConflict, { props: { conflict } });

        const button = screen.getByRole("button", { name: "Local save" });

        await fireEvent.click(button);

        expect(conflict.resolve).toHaveBeenCalledWith(conflict.deviceSave);
        expect(navigation.invalidateAll).toHaveBeenCalledOnce();
    });

    test("loads the cloud save when it's picked", async () => {
        render(SaveConflict, { props: { conflict } });

        const button = screen.getByRole("button", { name: "Cloud save" });

        await fireEvent.click(button);

        expect(conflict.resolve).toHaveBeenCalledWith(conflict.accountSave);
        expect(navigation.invalidateAll).toHaveBeenCalledOnce();
    });
});
