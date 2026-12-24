import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import * as arcana from "@js/arcana/test/fixtures.js";
import {
    raw,
    foolRank1,
    foolRank2,
    timelineOf,
} from "@js/schedule/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderCard(completed) {
    const log = completed.map(({ id }) => id);

    page.data.game = new Game([], { log });
    page.data.timeline = timelineOf(raw.foolRank1, raw.foolRank2);

    const props = { arcana: arcana.fool };
    const { container } = render(SocialBond, { props });

    return container.querySelector("social-bond");
}

describe("a Social Bond's card", () => {
    test("shows its Arcana, its character and its rank out of 10", () => {
        const card = renderCard([foolRank1, foolRank2]);

        expect(card.querySelector("arcana").textContent).toBe("fool");
        expect(card.querySelector("character").textContent).toBe("S.E.E.S.");
        expect(card.querySelector("rank").textContent).toBe("Rank 2/10");
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard([foolRank1]);

        expect(card.dataset.arcana).toBe(arcana.fool.name);
    });
});
