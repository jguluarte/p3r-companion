import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { SaveFile } from "@js/core/storage.svelte.js";

import PlayerLevel from "@components/settings/PlayerLevel.svelte";

const yourLevel = { name: "Your level" };

afterEach(cleanup);

describe("the level field in Settings", () => {
    test("shows the level the save holds", () => {
        const { player } = new SaveFile({ save: { player_level: 7 } });

        render(PlayerLevel, { props: { player } });

        expect(screen.getByRole("spinbutton", yourLevel).value).toBe("7");
    });
});

describe("entering a level in Settings", () => {
    const enterLevel = async (player, value) => {
        render(PlayerLevel, { props: { player } });

        const field = screen.getByRole("spinbutton", yourLevel);

        await fireEvent.change(field, { target: { value } });
    };

    test("saves a level the game has", async () => {
        const { player } = new SaveFile();

        await enterLevel(player, "7");

        expect(player.level).toBe(7);
    });

    test("doesn't save an emptied field", async () => {
        const { player } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(player, "");

        expect(player.level).toBe(7);
    });

    test("doesn't save a level of 0", async () => {
        const { player } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(player, "0");

        expect(player.level).toBe(7);
    });

    test("doesn't save a level past the game's last", async () => {
        const { player } = new SaveFile({ save: { player_level: 7 } });

        await enterLevel(player, "100");

        expect(player.level).toBe(7);
    });
});
