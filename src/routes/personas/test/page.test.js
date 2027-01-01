import { tick } from "svelte";
import {
    vi,
    test,
    expect,
    describe,
    afterEach,
    beforeAll,
    beforeEach,
} from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { MAX_LEVEL } from "@constants";
import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

import Personas from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeAll(async () => (page.data.arcana = await loadArcanaFromYAML()));

beforeEach(() => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];

    page.data.game = new Game({
        personas,
        bondRankUps: [foolRank1, foolRank2],
    });
    page.data.game.player.level = MAX_LEVEL;
});

afterEach(cleanup);

function listedNames() {
    return screen.getAllByRole("link").map((link) => link.textContent);
}

function search(text) {
    const searchbox = screen.getByPlaceholderText("Filter by name");

    return fireEvent.input(searchbox, { target: { value: text } });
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

        expect(listedNames()).toEqual(["Black Frost", "Jack Frost"]);
    });
});

describe("searching the Personas page", () => {
    beforeEach(() => {
        const personas = [fixture.pixie, fixture.jackFrost];

        page.data.game = new Game({ personas });
        page.data.game.player.level = 8;
    });

    test("lists every Persona while the search is empty", () => {
        render(Personas, { props: { data: page.data } });

        expect(listedNames()).toEqual(["Jack Frost", "Pixie"]);
    });

    test("lists the Personas whose name holds the search", async () => {
        render(Personas, { props: { data: page.data } });

        await search("Frost");

        expect(listedNames()).toEqual(["Jack Frost"]);
    });

    test("lists no Persona when no name holds the search", async () => {
        render(Personas, { props: { data: page.data } });

        await search("Nekomata");

        expect(screen.queryAllByRole("link")).toHaveLength(0);
    });
});
