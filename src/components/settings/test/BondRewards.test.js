import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

import BondRewards from "@components/settings/BondRewards.svelte";

const rewards = { name: "Show rank 10 rewards" };

afterEach(cleanup);
afterEach(() => localStorage.clear());

describe("the rank 10 rewards switch in Settings", () => {
    test("is off in a new game", () => {
        render(BondRewards, { props: { game: new Game() } });

        expect(screen.getByRole("switch", rewards).checked).toBe(false);
    });

    test("is on where the save shows them", () => {
        const saveFile = new SaveFile({ save: { show_bond_rewards: true } });
        const game = new Game({ saveFile });

        render(BondRewards, { props: { game } });

        expect(screen.getByRole("switch", rewards).checked).toBe(true);
    });
});

describe("switching the rank 10 rewards in Settings", () => {
    test("on shows them", async () => {
        const game = new Game();

        render(BondRewards, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", rewards));

        expect(game.shouldShowBondRewards).toBe(true);
    });

    test("off hides them", async () => {
        const saveFile = new SaveFile({ save: { show_bond_rewards: true } });
        const game = new Game({ saveFile });

        render(BondRewards, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", rewards));

        expect(game.shouldShowBondRewards).toBe(false);
    });
});
