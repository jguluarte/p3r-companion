import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { SaveFile } from "@js/core/storage.svelte.js";

import PlayerLevel from "@components/settings/PlayerLevel.svelte";

const yourLevel = { name: "Your level" };

afterEach(cleanup);

describe("the level field in Settings", () => {
    test("shows the level the save holds", () => {
        const { settings } = new SaveFile({ save: { player_level: 7 } });

        render(PlayerLevel, { props: { settings } });

        expect(screen.getByRole("spinbutton", yourLevel).value).toBe("7");
    });
});

describe("entering a level in Settings", () => {
    const enterLevel = async (settings, value) => {
        render(PlayerLevel, { props: { settings } });

        const field = screen.getByRole("spinbutton", yourLevel);

        await fireEvent.change(field, { target: { value } });
    };

    test("saves a level the game has", async () => {
        const { settings } = new SaveFile();

        await enterLevel(settings, "7");

        expect(settings.playerLevel).toBe(7);
    });

    test("saves none once the field is emptied", async () => {
        const { settings } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(settings, "");

        expect(settings.playerLevel).toBeNull();
    });

    test("doesn't save a level of 0", async () => {
        const { settings } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(settings, "0");

        expect(settings.playerLevel).toBe(7);
    });

    test("doesn't save a level past the game's last", async () => {
        const { settings } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(settings, "100");

        expect(settings.playerLevel).toBe(7);
    });
});
