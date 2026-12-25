import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import { Persona } from "@js/persona/persona.js";
import * as fixture from "@js/persona/test/fixtures.js";
import {
    raw,
    foolRank1,
    foolRank2,
    timelineOf,
} from "@js/schedule/test/fixtures.js";

import Personas from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const blackFrost = Persona.fromYAML({
    ...fixture.raw.blackFrost,
    prerequisite: { fool: 2 },
});

beforeEach(() => {
    const personas = [fixture.jackFrost, fixture.arsene, blackFrost];

    page.data.game = new Game({ personas: fixture.byName(personas) });
    page.data.timeline = timelineOf(raw.foolRank1, raw.foolRank2);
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

    test("leaves out a bond's Persona below the rank it needs", async () => {
        render(Personas, { props: { data: page.data } });

        page.data.game.activities.complete(foolRank1);
        await tick();

        expect(listedNames()).toEqual(["Jack Frost"]);
    });

    test("lists a bond's Persona once the bond reaches its rank", async () => {
        render(Personas, { props: { data: page.data } });

        page.data.game.activities.complete(foolRank2);
        await tick();

        expect(listedNames()).toEqual(["Jack Frost", "Black Frost"]);
    });
});
