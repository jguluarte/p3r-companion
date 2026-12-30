import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Device, SaveFile } from "@js/core/storage.svelte.js";

import PlayerLevel from "@components/PlayerLevel.svelte";

const device = new Device();

const startAtLevel = (level) => {
    const saveFile = new SaveFile({ save: { player_level: level }, device });

    render(PlayerLevel, { props: { player: saveFile.player } });
};

const getLevel = () => screen.getByRole("status", { name: "Your level" });
const getLower = () => screen.getByRole("button", { name: "Lower your level" });
const getRaise = () => screen.getByRole("button", { name: "Raise your level" });

afterEach(cleanup);
afterEach(() => localStorage.clear());

describe("your level", () => {
    test("is the level the save holds", () => {
        startAtLevel(7);

        expect(getLevel().textContent).toBe("7");
    });

    test("goes up by one, and is saved", async () => {
        startAtLevel(7);

        await fireEvent.click(getRaise());

        expect(getLevel().textContent).toBe("8");
        expect(device.read().player_level).toBe(8);
    });

    test("goes down by one, and is saved", async () => {
        startAtLevel(7);

        await fireEvent.click(getLower());

        expect(getLevel().textContent).toBe("6");
        expect(device.read().player_level).toBe(6);
    });

    test("stops at 1", async () => {
        startAtLevel(2);

        await fireEvent.click(getLower());

        expect(getLevel().textContent).toBe("1");
        expect(getLower().disabled).toBe(true);
        expect(getRaise().disabled).toBe(false);
    });

    test("stops at 99", async () => {
        startAtLevel(98);

        await fireEvent.click(getRaise());

        expect(getLevel().textContent).toBe("99");
        expect(getRaise().disabled).toBe(true);
        expect(getLower().disabled).toBe(false);
    });
});
