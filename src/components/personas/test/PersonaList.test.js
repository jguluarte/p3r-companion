import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { AFFINITY, ELEMENT } from "@constants";
import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    const save = { persona: [fixture.pixie.name] };

    page.data = { game: new Game({ save }) };
});

afterEach(cleanup);

function renderList(personas) {
    const { container } = render(PersonaList, { props: { personas } });

    return container.querySelector("persona-list");
}

function renderEntry(persona) {
    return renderList([persona]).querySelector("persona");
}

function renderAffinities(persona) {
    const entry = renderEntry(persona);

    return within(entry.querySelector("elemental-affinities"));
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

    test("heads each Arcana's Personas with the Arcana", () => {
        const personas = [fixture.arsene, fixture.jackFrost, fixture.pixie];
        const list = renderList(personas);
        const bands = [...list.querySelectorAll("arcana-band")];

        expect(bands.map((band) => band.textContent.trim())).toEqual([
            fixture.arsene.arcana,
            fixture.jackFrost.arcana,
            fixture.pixie.arcana,
        ]);
    });

    test("names each element over its affinities column", () => {
        const columns = renderList([fixture.pixie]).querySelector("columns");
        const elements = within(columns).getAllByRole("img");

        expect(elements.map((element) => element.title)).toEqual(
            Object.values(ELEMENT),
        );
    });
});

describe("a Persona's entry", () => {
    test("shows its name and level", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.querySelector("name").textContent).toBe("Pixie");
        expect(entry.querySelector("level").textContent).toBe("2");
    });

    test("links its name to its page", () => {
        renderEntry(fixture.jackFrost);

        const name = fixture.jackFrost.name;
        const link = screen.getByRole("link", { name });

        expect(link.getAttribute("href")).toBe(`#/personas/${name}`);
    });

    test("has its registration, name, level, affinities and tags", () => {
        const entry = renderEntry(fixture.pixie);

        expect(piecesOf(entry)).toEqual(
            new Set([
                "registration",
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

    test("is marked registered once it's in the compendium", () => {
        const entry = within(renderEntry(fixture.pixie));

        expect(entry.getByRole("img", { name: "Registered" })).toBeTruthy();
    });

    test("is marked not registered until it's in the compendium", () => {
        const entry = within(renderEntry(fixture.jackFrost));
        const notRegistered = { name: "Not registered" };

        expect(entry.getByRole("img", notRegistered)).toBeTruthy();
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

describe("a Persona's elemental affinities", () => {
    test("name its affinity to each element", () => {
        const affinities = renderAffinities(fixture.pixie);
        const elements = Object.values(ELEMENT);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const elecResist = affinityLabel(ELEMENT.elec, AFFINITY.resist);

        expect(affinities.getAllByRole("img")).toHaveLength(elements.length);
        expect(affinities.getByRole("img", { name: iceWeak })).toBeTruthy();
        expect(affinities.getByRole("img", { name: elecResist })).toBeTruthy();
    });

    test("name an element it's normal to", () => {
        renderList([fixture.pixie]);
        const slashNormal = affinityLabel(ELEMENT.slash, AFFINITY.normal);

        expect(screen.getByRole("img", { name: slashNormal })).toBeTruthy();
    });

    test("name the element and the affinity in their hover text", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(ice.title).toBe(iceWeak);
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
