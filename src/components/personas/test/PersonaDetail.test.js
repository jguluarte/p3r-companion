import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { AFFINITY, ELEMENT, STAT, STAT_ACRONYM } from "@constants";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaDetail from "@components/personas/PersonaDetail.svelte";

afterEach(cleanup);

function renderDetail(persona) {
    const { container } = render(PersonaDetail, { props: { persona } });

    return container.querySelector("persona");
}

function statLabel(persona, stat) {
    return `${stat}: ${persona.stats.get(stat)}`;
}

function affinityLabel(element, affinity) {
    return `${element}: ${affinity}`;
}

describe("a Persona's detail", () => {
    test("is headed by the Persona's name", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getByText(fixture.jackFrost.name)).toBeTruthy();
    });

    test("is headed by the Persona's Arcana", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");
        const arcana = fixture.jackFrost.arcana.name;

        expect(within(header).getByText(arcana)).toBeTruthy();
    });

    test("is headed by the Persona's level", () => {
        const header = renderDetail(fixture.jackFrost).querySelector("header");

        expect(within(header).getByText(fixture.jackFrost.level)).toBeTruthy();
    });

    test("carries the Persona's Arcana for the stylesheet to colour", () => {
        const detail = renderDetail(fixture.jackFrost);

        expect(detail.dataset.arcana).toBe(fixture.jackFrost.arcana.name);
    });
});

describe("a Persona's stats", () => {
    test("name a stat with its value", () => {
        renderDetail(fixture.jackFrost);

        const label = statLabel(fixture.jackFrost, STAT.magic);

        expect(screen.getByRole("img", { name: label })).toBeTruthy();
    });

    test("show a stat's acronym", () => {
        renderDetail(fixture.jackFrost);

        const label = statLabel(fixture.jackFrost, STAT.magic);
        const magic = screen.getByRole("img", { name: label });

        expect(within(magic).getByText(STAT_ACRONYM[STAT.magic])).toBeTruthy();
    });

    test("show a stat's value", () => {
        renderDetail(fixture.jackFrost);

        const value = fixture.jackFrost.stats.get(STAT.magic);
        const label = statLabel(fixture.jackFrost, STAT.magic);
        const magic = screen.getByRole("img", { name: label });

        expect(within(magic).getByText(value)).toBeTruthy();
    });

    test("light a bar for its share of the highest rounded up to ten", () => {
        renderDetail(fixture.blackFrost);

        const label = statLabel(fixture.blackFrost, STAT.luck);
        const luck = screen.getByRole("img", { name: label });

        expect(luck.querySelectorAll("segment")).toHaveLength(10);
        expect(luck.querySelectorAll("segment.lit")).toHaveLength(5);
    });

    test("light a segment the stat reaches only part of", () => {
        renderDetail(fixture.blackFrost);

        const label = statLabel(fixture.blackFrost, STAT.agility);
        const agility = screen.getByRole("img", { name: label });

        expect(agility.querySelectorAll("segment.lit")).toHaveLength(7);
    });

    test("mark the highest", () => {
        renderDetail(fixture.jackFrost);

        const label = statLabel(fixture.jackFrost, STAT.magic);
        const magic = screen.getByRole("img", { name: label });

        expect(magic.classList.contains("highest")).toBe(true);
    });

    test("leave a lower stat unmarked", () => {
        renderDetail(fixture.jackFrost);

        const label = statLabel(fixture.jackFrost, STAT.strength);
        const strength = screen.getByRole("img", { name: label });

        expect(strength.classList.contains("highest")).toBe(false);
    });
});

describe("a Persona's affinities", () => {
    test("name its affinity to each element", () => {
        const persona = renderDetail(fixture.jackFrost);
        const affinities = within(persona.querySelector("affinities"));
        const elements = Object.values(ELEMENT);
        const fireWeak = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const iceNull = affinityLabel(ELEMENT.ice, AFFINITY.null);

        expect(affinities.getAllByRole("img")).toHaveLength(elements.length);
        expect(affinities.getByRole("img", { name: fireWeak })).toBeTruthy();
        expect(affinities.getByRole("img", { name: iceNull })).toBeTruthy();
    });

    test("show an element's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const fire = screen.getByRole("img", { name: label });

        expect(within(fire).getByText(ELEMENT.fire)).toBeTruthy();
    });

    test("show a weak affinity's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.fire, AFFINITY.weak);
        const fire = screen.getByRole("img", { name: label });

        expect(within(fire).getByText(AFFINITY.weak)).toBeTruthy();
    });

    test("show a resist affinity's name", () => {
        renderDetail(fixture.pixie);

        const label = affinityLabel(ELEMENT.elec, AFFINITY.resist);
        const elec = screen.getByRole("img", { name: label });

        expect(within(elec).getByText(AFFINITY.resist)).toBeTruthy();
    });

    test("show a null affinity's name", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(within(ice).getByText(AFFINITY.null)).toBeTruthy();
    });

    test("show a repel affinity's name", () => {
        renderDetail(fixture.blackFrost);

        const label = affinityLabel(ELEMENT.dark, AFFINITY.repel);
        const dark = screen.getByRole("img", { name: label });

        expect(within(dark).getByText(AFFINITY.repel)).toBeTruthy();
    });

    test("show a drain affinity's name", () => {
        renderDetail(fixture.blackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.drain);
        const ice = screen.getByRole("img", { name: label });

        expect(within(ice).getByText(AFFINITY.drain)).toBeTruthy();
    });

    test("mark an element the data leaves unsaid as normal", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.slash, AFFINITY.normal);
        const slash = screen.getByRole("img", { name: label });

        expect(slash.dataset.affinity).toBe(AFFINITY.normal);
    });

    test("carry their affinity for the stylesheet to mark", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(ice.dataset.affinity).toBe(AFFINITY.null);
    });

    test("carry their element for the stylesheet to colour", () => {
        renderDetail(fixture.jackFrost);

        const label = affinityLabel(ELEMENT.ice, AFFINITY.null);
        const ice = screen.getByRole("img", { name: label });

        expect(ice.dataset.element).toBe(ELEMENT.ice);
    });
});
