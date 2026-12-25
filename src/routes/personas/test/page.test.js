import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import * as fixture from "@js/persona/test/fixtures.js";

import Personas from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    const personas = fixture.byName([fixture.jackFrost, fixture.arsene]);

    page.data.game = new Game(personas);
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

    test("lists a pack's Personas once the pack is added", async () => {
        render(Personas, { props: { data: page.data } });

        page.data.game.ownedDLC.add(dlcPackWithId("p5r-1"));
        await tick();

        expect(listedNames()).toEqual(["Jack Frost", "Arsene"]);
    });
});
