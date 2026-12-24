import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

import Personas from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    page.data.game = new Game([fixture.jackFrost, fixture.arsene]);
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

    test("lists the Personas of a pack the player owns", () => {
        const personas = [fixture.jackFrost, fixture.arsene];
        const save = { owned_packs: [fixture.arsene.dlcPack.id] };

        page.data.game = new Game(personas, save);
        render(Personas, { props: { data: page.data } });

        expect(listedNames()).toEqual(["Jack Frost", "Arsene"]);
    });
});
