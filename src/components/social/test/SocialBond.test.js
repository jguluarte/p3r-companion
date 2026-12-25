import { cleanup, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { tick } from "svelte";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/arcana/test/fixtures.js";
import { blackFrost } from "@js/persona/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = new Game()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderCard(arcana, rank = 1) {
    const props = { arcana, rank, rewardPersona: blackFrost };
    const { container } = render(SocialBond, { props });

    return container.querySelector("social-bond");
}

describe("a Social Bond's card", () => {
    test("shows its Arcana, its character and its rank out of 10", () => {
        const card = renderCard(fixture.fool, 2);
        const { character } = fixture.fool;

        expect(card.querySelector("arcana").textContent).toBe("fool");
        expect(card.querySelector("character").textContent).toBe(character);
        expect(card.querySelector("rank value").textContent).toBe("2/10");
    });

    test("lights a segment of its bar for each rank it has, out of 10", () => {
        const card = renderCard(fixture.fool, 2);

        expect(card.querySelectorAll("bar segment")).toHaveLength(10);
        expect(card.querySelectorAll("bar segment.lit")).toHaveLength(2);
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard(fixture.fool);

        expect(card.dataset.arcana).toBe("fool");
    });
});

describe("a Social Bond's rank 10 reward", () => {
    test("stays hidden in a new game", () => {
        const card = renderCard(fixture.fool);

        expect(card.querySelector("reward")).toBeNull();
    });

    test("shows once Settings switches rank 10 rewards on", async () => {
        const card = renderCard(fixture.fool);

        page.data.game.shouldShowBondRewards = true;
        await tick();

        expect(card.querySelector("reward")).not.toBeNull();
    });
});

describe("a Social Bond's shown rank 10 reward", () => {
    const save = { show_bond_rewards: true };

    beforeEach(() => (page.data.game = new Game({ save })));

    test("is titled as the rank 10 reward", () => {
        const card = renderCard(fixture.fool);
        const title = card.querySelector("reward title");

        expect(title.textContent).toBe("Rank 10 reward");
    });

    test("links the Persona its Social Bond lets you fuse", () => {
        renderCard(fixture.fool);

        const { name } = blackFrost;

        expect(screen.getAllByRole("link", { name })).toHaveLength(1);
    });

    test("names the item its Social Bond also gives", () => {
        const card = renderCard(fixture.magician);

        expect(card.querySelector("item").textContent).toBe(
            "You also get the item Made-up Item",
        );
    });

    test("names no item when its Social Bond gives none", () => {
        const card = renderCard(fixture.fool);

        expect(card.querySelector("item")).toBeNull();
    });
});
