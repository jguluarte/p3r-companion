import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { fool } from "@js/arcana/test/fixtures.js";
import { foolRank1 } from "@js/schedule/test/fixtures.js";

import Settings from "@components/Settings.svelte";

const settings = { name: "Settings" };
const bondRewards = { name: "Show rank 10 Social Bond rewards" };

afterEach(cleanup);

describe("the Settings", () => {
    test("link to the Citations page", async () => {
        render(Settings, { props: { game: new Game() } });
        await fireEvent.click(screen.getByRole("button", { name: "Settings" }));

        const citations = screen.getByRole("link", { name: "Citations" });

        expect(citations.getAttribute("href")).toBe("#/citations");
    });
});

describe("the rank 10 reward switch in Settings", () => {
    const arcana = [fool];
    const bondRankUps = [foolRank1];

    test("waits for the game's first Social Bond", async () => {
        const game = new Game({ arcana, bondRankUps });

        render(Settings, { props: { game } });
        await fireEvent.click(screen.getByRole("button", settings));

        expect(screen.getByRole("switch", bondRewards).disabled).toBe(true);
    });

    test("can be switched once the game has a Social Bond", async () => {
        const game = new Game({ arcana, bondRankUps });

        game.activities.complete(foolRank1);
        render(Settings, { props: { game } });
        await fireEvent.click(screen.getByRole("button", settings));

        expect(screen.getByRole("switch", bondRewards).disabled).toBe(false);
    });
});
