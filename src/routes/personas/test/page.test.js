import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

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
        personas,
        bondRankUps: [foolRank1, foolRank2],
    });
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

function listedNames() {
    return screen.getAllByRole("link").map((link) => link.textContent);
}

function search(text) {
    const searchbox = screen.getByRole("searchbox");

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

        expect(listedNames()).toEqual(["Jack Frost", "Black Frost"]);
    });
});

describe("searching the Personas page", () => {
    beforeEach(() => {
        const personas = [fixture.pixie, fixture.jackFrost];

        page.data.game = new Game({ personas });
    });

    test("is done from the list's head, under the Persona column", () => {
        render(Personas, { props: { data: page.data } });

        const cell = screen.getByRole("searchbox").parentElement;

        expect(cell.localName).toBe("name");
        expect(cell.closest("persona-list > filters")).toBeTruthy();
    });

    test("lists every Persona while the search is empty", () => {
        render(Personas, { props: { data: page.data } });

        expect(listedNames()).toEqual(["Pixie", "Jack Frost"]);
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
