import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { fool } from "@js/social_bond/test/fixtures.js";
import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderCard(bond, completed) {
    const log = completed.map(({ id }) => id);

    page.data.game = new Game([], { log });

    const { container } = render(SocialBond, { props: { bond } });

    return container.querySelector("social-bond");
}

describe("a Social Bond's card", () => {
    test("shows its Arcana, its character and its rank out of 10", () => {
        const card = renderCard(fool, [foolRank1, foolRank2]);

        expect(card.querySelector("arcana").textContent).toBe("fool");
        expect(card.querySelector("character").textContent).toBe("S.E.E.S.");
        expect(card.querySelector("rank").textContent).toBe("Rank 2/10");
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard(fool, [foolRank1]);

        expect(card.dataset.arcana).toBe(fool.arcana.name);
    });
});
