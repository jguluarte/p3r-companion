import { describe, expect, test, vi } from "vitest";

import { Compendium } from "@js/core/compendium.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import {
    pixie,
    arsene,
    omoikane,
    nekomata,
    jackFrost,
    kingFrost,
    blackFrost,
    jackOLantern,
} from "@js/persona/test/fixtures.js";

const normalFusion = new NormalFusion(await loadArcanaChartFromYAML());
const everyPersona = await loadPersonasFromYAML();

const listNames = (recipes) =>
    recipes.map((recipe) => recipe.map(({ name }) => name));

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

describe("the compendium, asked about an activity's Personas", () => {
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

        expect(compendium.countRegistered(names)).toBe(1);
    });
});

describe("the compendium's formula for a Persona", () => {
    test("pair the unlocked Personas that fuse into it", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.formulaFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });

    test("leave out a pair with a Persona that isn't unlocked", () => {
        const unlocked = [pixie, nekomata, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.formulaFor(jackFrost)).toEqual([]);
    });

    test("pair the Personas given in place of the unlocked ones", () => {
        const fusable = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => [pixie, jackFrost]);

        expect(compendium.formulaFor(jackFrost, fusable)).toEqual([
            [pixie, omoikane],
        ]);
    });

    test("go from the lowest total level to the highest", () => {
        const unlocked = [
            "Ara Mitama",
            "Angel",
            "Silky",
            "Pixie",
            "Omoikane",
            "Apsaras",
            "Nekomata",
            "Jack Frost",
        ].map((name) => everyPersona.get(name));
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        const recipes = compendium.formulaFor(everyPersona.get("Jack Frost"));

        expect(listNames(recipes)).toEqual([
            ["Silky", "Apsaras"],
            ["Pixie", "Omoikane"],
            ["Ara Mitama", "Angel"],
            ["Silky", "Omoikane"],
        ]);
    });

    test("go by name where their total levels are equal", () => {
        const unlocked = [
            "Silky",
            "Omoikane",
            "Angel",
            "Onmoraki",
            "Jack Frost",
        ].map((name) => everyPersona.get(name));
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        const recipes = compendium.formulaFor(everyPersona.get("Jack Frost"));

        expect(listNames(recipes)).toEqual([
            ["Angel", "Onmoraki"],
            ["Silky", "Omoikane"],
        ]);
    });
});

describe("the compendium's formula for a special fusion", () => {
    test("is its ingredients", () => {
        const unlocked = [jackFrost, jackOLantern, kingFrost, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.formulaFor(blackFrost)).toEqual([
            [jackFrost, jackOLantern, kingFrost],
        ]);
    });

    test("is left out while one of its ingredients isn't unlocked", () => {
        const unlocked = [jackFrost, jackOLantern, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.formulaFor(blackFrost)).toEqual([]);
    });

    test("is its ingredients among the Personas given", () => {
        const fusable = [jackFrost, jackOLantern, kingFrost, blackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => [blackFrost]);

        expect(compendium.formulaFor(blackFrost, fusable)).toEqual([
            [jackFrost, jackOLantern, kingFrost],
        ]);
    });
});

describe("the compendium's recipes using a Persona", () => {
    test("hold each unlocked partner with their result", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });

    test("hold each partner given with their result", () => {
        const fusable = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => [pixie]);

        expect(compendium.recipesUsing(pixie, fusable)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });
});

describe("the compendium, with every Persona but the DLC's", () => {
    const personas = [...everyPersona.values()];
    const unlocked = personas.filter((persona) => !persona.isDLC);
    const compendium = new Compendium([], vi.fn());

    compendium.setUpFusion(normalFusion, () => unlocked);

    const recipesUsing = (persona) => compendium.recipesUsing(persona);

    test("has a formula for every Persona", () => {
        const recipes = unlocked.flatMap(recipesUsing);
        const results = new Set(recipes.map(({ result }) => result));

        const unfusable = personas
            .filter((persona) => !results.has(persona))
            .filter((persona) => compendium.formulaFor(persona).length === 0);

        expect(unfusable).toEqual([]);
    });

    test("has a recipe using every Persona", () => {
        const unused = personas.filter(
            (persona) => recipesUsing(persona).length === 0,
        );

        expect(unused).toEqual([]);
    });
});

describe("the compendium, with a Persona from an owned DLC", () => {
    const names = [arsene.name, "Pixie"];

    test("has every one, counting the DLC's", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        compendium.setUpDLC(() => [arsene]);

        expect(compendium.hasEvery(names)).toBe(true);
    });

    test("counts the DLC's among the ones registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        compendium.setUpDLC(() => [arsene]);

        expect(compendium.countRegistered(names)).toBe(2);
    });
});
