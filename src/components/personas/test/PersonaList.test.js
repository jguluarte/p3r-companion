import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { AFFINITY, ELEMENT } from "@constants";
import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = new Game()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderList(personas) {
    const { container } = render(PersonaList, { props: { personas } });

    return container.querySelector("persona-list");
}

function renderEntry(persona) {
    return renderList([persona]).querySelector("persona");
}

function piecesOf(element) {
    return new Set([...element.children].map((piece) => piece.localName));
}

function affinityLabel(element, affinity) {
    return `${element}: ${affinity}`;
}

describe("the Persona list", () => {
    test("has an entry for each Persona", () => {
        const personas = [fixture.pixie, fixture.nekomata, fixture.jackFrost];
        const list = renderList(personas);

        expect(list.querySelectorAll("persona")).toHaveLength(3);
    });

    test("heads the Persona, level and affinity columns", () => {
        const list = renderList([fixture.pixie]);
        const columns = list.querySelector("columns");

        expect(piecesOf(columns)).toEqual(
            new Set(["heading", "level", "elemental-affinities"]),
        );
    });

    test("shows None while it has no Persona", () => {
        const list = renderList([]);

        expect(list.querySelector("none").textContent).toBe("None");
    });
});

describe("a Persona's entry", () => {
    test("shows its Arcana, name and level", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.querySelector("arcana").textContent).toBe("lovers");
        expect(entry.querySelector("name").textContent).toBe("Pixie");
        expect(entry.querySelector("level").textContent).toBe("2");
    });

    test("links its name to its page", () => {
        renderEntry(fixture.jackFrost);

        const name = fixture.jackFrost.name;
        const link = screen.getByRole("link", { name });

        expect(link.getAttribute("href")).toBe(`#/personas/${name}`);
    });

    test("has its mark, Arcana, name, level, affinities and tags", () => {
        const entry = renderEntry(fixture.pixie);

        expect(piecesOf(entry)).toEqual(
            new Set([
                "registered-mark",
                "arcana",
                "name",
                "level",
                "elemental-affinities",
                "tags",
            ]),
        );
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.dataset.arcana).toBe(fixture.pixie.arcana);
    });

    test("tags a DLC Persona", () => {
        const entry = renderEntry(fixture.arsene);

        expect(entry.querySelector("tag.dlc").textContent).toBe("DLC");
    });

    test("tags a special Persona", () => {
        const entry = renderEntry(fixture.blackFrost);

        expect(entry.querySelector("tag.fusion").textContent).toBe("Special");
    });

    test("leaves its tags empty for a normal Persona", () => {
        const entry = renderEntry(fixture.jackFrost);

        expect(entry.querySelector("tags").children).toHaveLength(0);
    });
});

describe("a Persona's registered mark", () => {
    const registered = { name: "Registered" };
    const notRegistered = { name: "Not registered" };

    test("says Not registered until the Persona is registered", () => {
        renderEntry(fixture.pixie);

        expect(screen.getAllByRole("img", notRegistered)).toHaveLength(1);
        expect(screen.queryByRole("img", registered)).toBeNull();
    });

    test("says Registered once the Persona is registered", () => {
        page.data.game.compendium.register(fixture.pixie);

        renderEntry(fixture.pixie);

        expect(screen.getAllByRole("img", registered)).toHaveLength(1);
        expect(screen.queryByRole("img", notRegistered)).toBeNull();
    });

    test("names its state on hover", () => {
        renderEntry(fixture.pixie);

        const mark = screen.getByRole("img", notRegistered);

        expect(mark.title).toBe("Not registered");
    });

    test("carries its state for the stylesheet to fill", () => {
        page.data.game.compendium.register(fixture.pixie);

        renderEntry(fixture.pixie);

        const mark = screen.getByRole("img", registered);

        expect(mark.dataset.registered).toBe("true");
    });
});

describe("a Persona's elemental affinities", () => {
    test("name its affinity to each element", () => {
        const entry = renderEntry(fixture.pixie);
        const affinities = entry.querySelector("elemental-affinities");
        const elements = Object.values(ELEMENT);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const elecResist = affinityLabel(ELEMENT.elec, AFFINITY.resist);

        expect(within(affinities).getAllByRole("img")).toHaveLength(
            elements.length,
        );
        expect(screen.getByRole("img", { name: iceWeak })).toBeTruthy();
        expect(screen.getByRole("img", { name: elecResist })).toBeTruthy();
    });

    test("name an element it's normal to", () => {
        renderList([fixture.pixie]);
        const slashNormal = affinityLabel(ELEMENT.slash, AFFINITY.normal);

        expect(screen.getByRole("img", { name: slashNormal })).toBeTruthy();
    });

    test("name the element and its affinity on hover", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(ice.title).toBe(iceWeak);
    });

    test("hold the element's name and the affinity's", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(within(ice).getByText(ELEMENT.ice)).toBeTruthy();
        expect(within(ice).getByText(AFFINITY.weak)).toBeTruthy();
    });

    test("head each column with its element, named on hover", () => {
        const list = renderList([fixture.pixie]);
        const heads = list.querySelectorAll("columns element");

        const titles = [...heads].map((head) => head.title);

        expect(titles).toEqual(Object.values(ELEMENT));
    });

    test("carry their affinity for the stylesheet to mark", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(ice.dataset.affinity).toBe(AFFINITY.weak);
    });

    test("carry their element for the stylesheet to colour", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(ice.dataset.element).toBe(ELEMENT.ice);
    });
});
