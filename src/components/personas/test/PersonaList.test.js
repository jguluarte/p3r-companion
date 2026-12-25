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

    test("heads the name, Arcana, level and affinity columns", () => {
        const list = renderList([fixture.pixie]);
        const columns = list.querySelector("columns");

        expect(piecesOf(columns)).toEqual(
            new Set(["name", "arcana", "level", "elemental-affinities"]),
        );
    });

    test("heads each element's column with the element's name", () => {
        const list = renderList([fixture.pixie]);
        const heads = list.querySelectorAll("columns element");
        const names = [...heads].map((head) => head.textContent);

        expect(names).toEqual(Object.values(ELEMENT));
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

    test("has its Arcana, name, level, affinities and tags", () => {
        const entry = renderEntry(fixture.pixie);

        expect(piecesOf(entry)).toEqual(
            new Set([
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

    test("marks a registered Persona", () => {
        page.data.game.compendium.register(fixture.pixie);

        const entry = renderEntry(fixture.pixie);

        expect(entry.dataset.registered).toBe("true");
    });

    test("marks a Persona not registered", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.dataset.registered).toBe("false");
    });
});

describe("a Persona's elemental affinities", () => {
    test("name its affinity to each element", () => {
        renderList([fixture.pixie]);
        const elements = Object.values(ELEMENT);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const elecResist = affinityLabel(ELEMENT.elec, AFFINITY.resist);

        expect(screen.getAllByRole("img")).toHaveLength(elements.length);
        expect(screen.getByRole("img", { name: iceWeak })).toBeTruthy();
        expect(screen.getByRole("img", { name: elecResist })).toBeTruthy();
    });

    test("name an element it's normal to", () => {
        renderList([fixture.pixie]);
        const slashNormal = affinityLabel(ELEMENT.slash, AFFINITY.normal);

        expect(screen.getByRole("img", { name: slashNormal })).toBeTruthy();
    });

    test("show the element's name and the affinity's", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(within(ice).getByText(ELEMENT.ice)).toBeTruthy();
        expect(within(ice).getByText(AFFINITY.weak)).toBeTruthy();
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
