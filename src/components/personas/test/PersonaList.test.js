import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/svelte";

import { AFFINITY, ELEMENT, RESISTIBLE_ELEMENT } from "@constants";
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

function childNames(element) {
    return new Set([...element.children].map((piece) => piece.localName));
}

function affinityLabel(element, affinity) {
    return `${element}: ${affinity}`;
}

function findAffinities(persona) {
    return within(renderEntry(persona).querySelector("elemental-affinities"));
}

describe("the Persona list", () => {
    test("has an entry for each Persona", () => {
        const personas = [fixture.pixie, fixture.nekomata, fixture.jackFrost];
        const list = renderList(personas);

        expect(list.querySelectorAll("persona")).toHaveLength(3);
    });

    test("heads the Persona, Arcana and affinity columns", () => {
        const list = renderList([fixture.pixie]);
        const columns = list.querySelector("columns");

        expect(childNames(columns)).toEqual(
            new Set(["heading", "arcana", "elemental-affinities"]),
        );
    });

    test("heads each affinity column with its element", () => {
        const list = renderList([fixture.pixie]);
        const columns = within(list.querySelector("columns"));
        const elements = Object.values(RESISTIBLE_ELEMENT);
        const heads = columns.getAllByRole("img");

        expect(heads.map((head) => head.dataset.element)).toEqual(elements);
    });

    test("heads no affinity column with almighty", () => {
        const list = renderList([fixture.pixie]);
        const columns = within(list.querySelector("columns"));
        const almighty = columns.queryByRole("img", { name: ELEMENT.almighty });

        expect(almighty).toBeNull();
    });

    test("names an affinity column's element in hover text", () => {
        const list = renderList([fixture.pixie]);
        const columns = within(list.querySelector("columns"));
        const ice = columns.getByRole("img", { name: ELEMENT.ice });

        expect(ice.title).toBe(ELEMENT.ice);
    });

    test("has no search row unless it is handed a search", () => {
        const list = renderList([fixture.pixie]);

        expect(list.querySelector("search")).toBeNull();
    });

    test("shows None while it has no Persona", () => {
        const list = renderList([]);

        expect(list.querySelector("none").textContent).toBe("None");
    });
});

describe("a Persona's entry", () => {
    test("shows its Arcana and name", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.querySelector("arcana").textContent).toBe("lovers");
        expect(entry.querySelector("name").textContent).toBe("Pixie");
    });

    test("names its Arcana with no card beside it", () => {
        const arcana = renderEntry(fixture.pixie).querySelector("arcana");

        expect(arcana.children).toHaveLength(0);
    });

    test("links its name to its page", () => {
        renderEntry(fixture.jackFrost);

        const name = fixture.jackFrost.name;
        const link = screen.getByRole("link", { name });

        expect(link.getAttribute("href")).toBe(`#/personas/${name}`);
    });

    test("has its card, Arcana, name, affinities and tags", () => {
        page.data.game.compendium.register(fixture.pixie);

        const entry = renderEntry(fixture.pixie);

        expect(childNames(entry)).toEqual(
            new Set([
                "compendium-card",
                "arcana",
                "name",
                "elemental-affinities",
                "tags",
            ]),
        );
    });

    test("shows an empty slot for a Persona not registered", () => {
        const entry = within(renderEntry(fixture.pixie));
        const card = entry.getByRole("img", { name: "Not registered" });

        expect(card.dataset.registered).toBe("false");
    });

    test("shows its card once the Persona is registered", () => {
        page.data.game.compendium.register(fixture.pixie);

        const entry = within(renderEntry(fixture.pixie));
        const card = entry.getByRole("img", { name: "Registered" });

        expect(card.dataset.registered).toBe("true");
    });

    test("says whether it is registered in its card's hover text", () => {
        const entry = within(renderEntry(fixture.pixie));
        const card = entry.getByRole("img", { name: "Not registered" });

        expect(card.title).toBe("Not registered");
    });

    test("carries its Arcana on its card for the stylesheet to draw", () => {
        const card = renderEntry(fixture.pixie).querySelector(
            "compendium-card",
        );

        expect(card.dataset.arcana).toBe(fixture.pixie.arcana);
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const entry = renderEntry(fixture.pixie);

        expect(entry.dataset.arcana).toBe(fixture.pixie.arcana);
    });

    test("tags a DLC Persona", () => {
        const entry = renderEntry(fixture.arsene);

        expect(entry.querySelector("tag.dlc").textContent).toBe("DLC");
    });

    test("leaves its tags empty for a normal Persona", () => {
        const entry = renderEntry(fixture.jackFrost);

        expect(entry.querySelector("tags").children).toHaveLength(0);
    });
});

describe("registering a Persona from its entry", () => {
    const press = (name) =>
        fireEvent.click(screen.getByRole("button", { name }));

    test("asks first, naming the Persona", async () => {
        renderList([fixture.pixie, fixture.jackFrost]);

        await press("Register Pixie");

        const popup = screen.getByRole("dialog", { name: "Register Pixie?" });

        expect(popup.open).toBe(true);
        expect(page.data.game.compendium.has(fixture.pixie)).toBe(false);
    });

    test("registers the Persona once confirmed", async () => {
        renderList([fixture.pixie, fixture.jackFrost]);

        await press("Register Pixie");
        await press("Register");

        expect(page.data.game.compendium.personas).toEqual(["Pixie"]);
        expect(screen.getByRole("img", { name: "Registered" })).toBeTruthy();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("registers nothing once cancelled", async () => {
        renderList([fixture.pixie, fixture.jackFrost]);

        await press("Register Pixie");
        await press("Cancel");

        expect(page.data.game.compendium.personas).toEqual([]);
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("moves the focus to the Persona's link once confirmed", async () => {
        renderList([fixture.pixie]);

        await press("Register Pixie");
        await press("Register");

        const link = screen.getByRole("link", { name: "Pixie" });

        expect(document.activeElement).toBe(link);
    });

    test("returns the focus to the card once cancelled", async () => {
        renderList([fixture.pixie]);

        await press("Register Pixie");
        await press("Cancel");

        const card = screen.getByRole("button", { name: "Register Pixie" });

        expect(document.activeElement).toBe(card);
    });

    test("has nothing to press on a registered Persona's card", () => {
        page.data.game.compendium.register(fixture.pixie);

        renderList([fixture.pixie]);

        expect(screen.queryByRole("button")).toBeNull();
    });
});

describe("a Persona's elemental affinities", () => {
    test("name its affinity to each element", () => {
        const affinities = findAffinities(fixture.pixie);
        const elements = Object.values(RESISTIBLE_ELEMENT);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const elecResist = affinityLabel(ELEMENT.elec, AFFINITY.resist);

        expect(affinities.getAllByRole("img")).toHaveLength(elements.length);
        expect(affinities.getByRole("img", { name: iceWeak })).toBeTruthy();
        expect(affinities.getByRole("img", { name: elecResist })).toBeTruthy();
    });

    test("leave out almighty", () => {
        const affinities = findAffinities(fixture.pixie);
        const label = affinityLabel(ELEMENT.almighty, AFFINITY.normal);
        const almighty = affinities.queryByRole("img", { name: label });

        expect(almighty).toBeNull();
    });

    test("name an element it's normal to", () => {
        renderList([fixture.pixie]);
        const slashNormal = affinityLabel(ELEMENT.slash, AFFINITY.normal);

        expect(screen.getByRole("img", { name: slashNormal })).toBeTruthy();
    });

    test("name the element and its affinity in hover text", () => {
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

    test("carry a normal affinity for the stylesheet to leave out", () => {
        renderList([fixture.pixie]);
        const slashNormal = affinityLabel(ELEMENT.slash, AFFINITY.normal);
        const slash = screen.getByRole("img", { name: slashNormal });

        expect(slash.dataset.affinity).toBe(AFFINITY.normal);
    });

    test("carry their element for the stylesheet to colour", () => {
        renderList([fixture.pixie]);
        const iceWeak = affinityLabel(ELEMENT.ice, AFFINITY.weak);
        const ice = screen.getByRole("img", { name: iceWeak });

        expect(ice.dataset.element).toBe(ELEMENT.ice);
    });
});
