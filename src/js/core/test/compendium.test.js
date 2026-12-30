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

describe("the compendium, asked about an Arcana", () => {
    test("has it once one of its Personas is registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        compendium.setUpFusion(normalFusion, () => [pixie]);

        expect(compendium.hasArcana(pixie.arcana)).toBe(true);
    });

    test("doesn't have it while its Persona is only unlocked", () => {
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => [pixie]);

        expect(compendium.hasArcana(pixie.arcana)).toBe(false);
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

describe("the compendium, asked if it has a Persona's ingredients", () => {
    test("has them once a recipe's ingredients are registered", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium(["Pixie", "Omoikane"], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.canFuse(jackFrost)).toBe(true);
    });

    test("has a special fusion's once its recipe is registered", () => {
        const unlocked = [jackFrost, jackOLantern, kingFrost, blackFrost];
        const compendium = new Compendium(blackFrost.recipe, vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.canFuse(blackFrost)).toBe(true);
    });

    test("doesn't have them while nothing is registered", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.canFuse(jackFrost)).toBe(false);
    });

    test("doesn't have them while an ingredient isn't unlocked", () => {
        const unlocked = [pixie, nekomata, jackFrost];
        const compendium = new Compendium(["Pixie", "Omoikane"], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.canFuse(jackFrost)).toBe(false);
    });
});

describe("the compendium's recipes using a Persona", () => {
    test("hold each registered partner with their result", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium(["Omoikane"], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });

    test("leave out a partner that isn't registered", () => {
        const unlocked = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium([], vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        expect(compendium.recipesUsing(pixie)).toEqual([]);
    });

    test("hold each registered partner among those given", () => {
        const fusable = [pixie, nekomata, omoikane, jackFrost];
        const compendium = new Compendium(["Omoikane"], vi.fn());

        compendium.setUpFusion(normalFusion, () => [pixie]);

        expect(compendium.recipesUsing(pixie, fusable)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
    });
});

describe("the compendium's suggested recipes for a Persona", () => {
    const unlocked = [
        "Pixie",
        "Ara Mitama",
        "Forneus",
        "Silky",
        "Apsaras",
        "Angel",
        "Omoikane",
        "Nekomata",
        "Jack Frost",
    ].map((name) => everyPersona.get(name));

    const buildCompendium = (registered) => {
        const compendium = new Compendium(registered, vi.fn());

        compendium.setUpFusion(normalFusion, () => unlocked);

        return compendium;
    };

    const jackFrost = everyPersona.get("Jack Frost");

    const suggestRecipes = (compendium, gathered) =>
        listNames(compendium.suggestedRecipesFor(jackFrost, gathered));

    test("put two gathered ingredients before one", () => {
        const gathered = ["Ara Mitama", "Angel", "Pixie"];

        expect(suggestRecipes(buildCompendium([]), gathered)).toEqual([
            ["Ara Mitama", "Angel"],
            ["Pixie", "Omoikane"],
            ["Silky", "Apsaras"],
        ]);
    });

    test("put one gathered ingredient before none", () => {
        const gathered = ["Omoikane"];

        expect(suggestRecipes(buildCompendium([]), gathered)).toEqual([
            ["Pixie", "Omoikane"],
            ["Silky", "Omoikane"],
            ["Silky", "Apsaras"],
        ]);
    });

    test("break a tie by the ingredients registered", () => {
        const compendium = buildCompendium(["Angel"]);

        expect(suggestRecipes(compendium, [])).toEqual([
            ["Ara Mitama", "Angel"],
            ["Silky", "Apsaras"],
            ["Pixie", "Omoikane"],
        ]);
    });

    test("break a tie by the lower total level", () => {
        const gathered = ["Silky"];

        expect(suggestRecipes(buildCompendium([]), gathered)).toEqual([
            ["Silky", "Apsaras"],
            ["Silky", "Omoikane"],
            ["Pixie", "Omoikane"],
        ]);
    });

    test("are three at most", () => {
        const compendium = buildCompendium([]);

        expect(compendium.formulaFor(jackFrost)).toHaveLength(4);
        expect(suggestRecipes(compendium, [])).toHaveLength(3);
    });

    test("with nothing gathered, go by the tie-breakers alone", () => {
        expect(suggestRecipes(buildCompendium([]), [])).toEqual([
            ["Silky", "Apsaras"],
            ["Pixie", "Omoikane"],
            ["Ara Mitama", "Angel"],
        ]);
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
