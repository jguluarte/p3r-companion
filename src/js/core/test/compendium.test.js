import { describe, expect, test, vi } from "vitest";

import { Compendium } from "@js/core/compendium.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import {
    pixie,
    omoikane,
    nekomata,
    jackFrost,
    kingFrost,
    blackFrost,
    jackOLantern,
} from "@js/persona/test/fixtures.js";

const arcanaChart = await loadArcanaChartFromYAML();

describe("the compendium", () => {
    test("has the Personas registered in it", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.has(pixie)).toBe(true);
    });

    test("doesn't have a Persona that isn't registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.has(jackFrost)).toBe(false);
    });

    test("has a Persona once it's registered", () => {
        const compendium = new Compendium([], vi.fn());

        compendium.register(pixie);

        expect(compendium.has(pixie)).toBe(true);
    });

    test("lets a Persona go once it's unregistered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        compendium.unregister(pixie);

        expect(compendium.has(pixie)).toBe(false);
    });

    test("is saved when a Persona is registered", () => {
        const save = vi.fn();
        const compendium = new Compendium([], save);

        compendium.register(pixie);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("is saved when a Persona is unregistered", () => {
        const save = vi.fn();
        const compendium = new Compendium(["Pixie"], save);

        compendium.unregister(pixie);

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("the compendium, asked about a line's Personas", () => {
    const names = ["Pixie", "Nekomata"];

    test("has every one once each is registered", () => {
        const compendium = new Compendium(names, vi.fn());

        expect(compendium.hasEvery(names)).toBe(true);
    });

    test("doesn't have every one while one isn't registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.hasEvery(names)).toBe(false);
    });

    test("counts the ones registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.countOf(names)).toBe(1);
    });
});

describe("the compendium's recipes for a Persona", () => {
    test("pair the unlocked Personas that fuse into it", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => unlocked);

        expect(compendium.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });

    test("leave out a pair with a Persona that isn't unlocked", () => {
        const unlocked = [pixie, nekomata, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => unlocked);

        expect(compendium.recipesFor(jackFrost)).toEqual([]);
    });

    test("pair the Personas given in place of the unlocked ones", () => {
        const fusable = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => [pixie, jackFrost]);

        expect(compendium.recipesFor(jackFrost, fusable)).toEqual([
            [pixie, omoikane],
        ]);
    });
});

describe("the compendium's recipe for a special fusion", () => {
    test("is its ingredients", () => {
        const unlocked = [jackFrost, jackOLantern, kingFrost, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => unlocked);

        expect(compendium.recipesFor(blackFrost)).toEqual([
            [jackFrost, jackOLantern, kingFrost],
        ]);
    });

    test("is left out while one of its ingredients isn't unlocked", () => {
        const unlocked = [jackFrost, jackOLantern, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => unlocked);

        expect(compendium.recipesFor(blackFrost)).toEqual([]);
    });

    test("is its ingredients among the Personas given", () => {
        const fusable = [jackFrost, jackOLantern, kingFrost, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => [blackFrost]);

        expect(compendium.recipesFor(blackFrost, fusable)).toEqual([
            [jackFrost, jackOLantern, kingFrost],
        ]);
    });
});

describe("the compendium's recipes using a Persona", () => {
    test("hold each unlocked partner with their result", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => unlocked);

        expect(compendium.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });

    test("hold each partner given with their result", () => {
        const fusable = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.fuseFrom(arcanaChart, () => [pixie]);

        expect(compendium.recipesUsing(pixie, fusable)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });
});
