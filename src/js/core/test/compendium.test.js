import { beforeEach, describe, expect, test, vi } from "vitest";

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

describe("the compendium's copy of a Persona", () => {
    let compendium;

    beforeEach(() => (compendium = new Compendium(["Jack Frost"], vi.fn())));

    const saveAtLevel = (level) => {
        compendium.startDraft(jackFrost);
        compendium.getDraft(jackFrost).level = level;
        compendium.saveDraft(jackFrost);
    };

    test("is missing until the Persona is registered", () => {
        expect(compendium.get(pixie)).toBeUndefined();
    });

    test("starts at the Persona's own level", () => {
        expect(compendium.get(jackFrost).level).toBe(8);
    });

    test("keeps its level while a draft of it changes", () => {
        compendium.startDraft(jackFrost);
        compendium.getDraft(jackFrost).level = 12;

        expect(compendium.get(jackFrost).level).toBe(8);
    });

    test("has its draft's level once that's saved", () => {
        saveAtLevel(12);

        expect(compendium.get(jackFrost).level).toBe(12);
        expect(compendium.getDraft(jackFrost)).toBeUndefined();
    });

    test("keeps its level once its draft is dropped", () => {
        compendium.startDraft(jackFrost);
        compendium.getDraft(jackFrost).level = 12;
        compendium.dropDraft(jackFrost);

        expect(compendium.get(jackFrost).level).toBe(8);
        expect(compendium.getDraft(jackFrost)).toBeUndefined();
    });

    test("is where its next draft starts", () => {
        saveAtLevel(12);

        compendium.startDraft(jackFrost);

        expect(compendium.getDraft(jackFrost).level).toBe(12);
    });

    test("starts over once the Persona is registered again", () => {
        saveAtLevel(12);

        compendium.unregister(jackFrost);
        compendium.register(jackFrost);

        expect(compendium.get(jackFrost).level).toBe(8);
    });

    test("loses its draft once the Persona is unregistered", () => {
        compendium.startDraft(jackFrost);
        compendium.unregister(jackFrost);

        expect(compendium.getDraft(jackFrost)).toBeUndefined();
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
