import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

import Personas from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];

    page.data.game = new Game({
        personas: fixture.byName(personas),
        bondRankUps: [foolRank1, foolRank2],
    });
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

function listedNames() {
    return screen.getAllByRole("link").map((link) => link.textContent);
}

describe("the Personas page", () => {
    test("lists the Personas available in the game", () => {
        render(Personas, { props: { data: page.data } });

        expect(listedNames()).toEqual(["Jack Frost"]);
    });

    test("lists a bond's Persona once the bond reaches its rank", async () => {
        render(Personas, { props: { data: page.data } });

        page.data.game.activities.complete(foolRank2);
        await tick();

        expect(listedNames()).toEqual(["Jack Frost", "Black Frost"]);
    });
});
