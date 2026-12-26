import { describe, expect, test, vi } from "vitest";

import { Persona } from "@js/persona/persona.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { Compendium } from "@js/core/compendium.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";

const chart = await loadArcanaChartFromYAML();

describe("a pair of Personas", () => {
    test("makes the lowest of the chart's Arcana at or above its level", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });

    test("with an even sum has its average plus one as its level", () => {
        const { nekomata, silky, tamLin, forneus } = fixture;
        const personas = [nekomata, silky, tamLin, forneus];
        const fusion = new NormalFusion(chart, personas);

        // (3 + 7) / 2 + 1 = 6: Silky's 5 is below it, Tam Lin's 13 above
        expect(fusion.recipesFor(tamLin)).toEqual([[nekomata, forneus]]);
    });

    test("makes the highest of the chart's Arcana when above them all", () => {
        const { pixie, nekomata, omoikane } = fixture;
        const personas = [pixie, nekomata, omoikane];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(nekomata)).toEqual([[pixie, omoikane]]);
    });

    test("of one Arcana makes the highest of it at or below its level", () => {
        const { pixie, silky, tamLin } = fixture;
        const personas = [pixie, silky, tamLin];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(silky)).toEqual([[pixie, tamLin]]);
    });

    test("of one Arcana steps down past either of the pair", () => {
        const { pixie, silky, tamLin } = fixture;
        const personas = [pixie, silky, tamLin];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(pixie)).toEqual([[silky, tamLin]]);
    });

    test("makes a special fusion only from its recipe", () => {
        const { pixie, omoikane } = fixture;
        const recipe = [fixture.silky.name, fixture.forneus.name];
        const raw = { ...fixture.raw.jackFrost, recipe };
        const jackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(jackFrost)).toEqual([]);
    });

    test("makes its special fusion where it is a special recipe", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(blackFrost)).toEqual([[pixie, omoikane]]);
        expect(fusion.recipesFor(jackFrost)).toEqual([]);
    });

    test("still fuses where it is only part of a special recipe", () => {
        const { pixie, silky, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, silky.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });
});

describe("the recipes using a Persona", () => {
    test("hold each partner and result the recipes for a Persona hold", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);

        expect(fusion.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
        expect(fusion.recipesUsing(omoikane)).toEqual([
            { partner: pixie, result: jackFrost },
        ]);
    });

    test("leave out a partner the two make nothing with", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesUsing(nekomata)).toEqual([]);
    });

    test("include the special fusion two ingredients make", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: blackFrost },
        ]);
    });

    test("include a special fusion's", () => {
        const { omoikane, jackFrost, blackFrost } = fixture;
        const personas = [omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(chart, personas);

        expect(fusion.recipesUsing(blackFrost)).toEqual([
            { partner: jackFrost, result: omoikane },
        ]);
    });
});

describe("whether a Persona can be fused", () => {
    const { pixie, nekomata, omoikane, jackFrost, blackFrost } = fixture;
    const personas = [pixie, nekomata, omoikane, jackFrost];
    const fusion = new NormalFusion(chart, personas);

    test("is yes once a recipe's ingredients are registered", () => {
        const compendium = new Compendium(["Pixie", "Omoikane"], vi.fn());

        expect(fusion.canFuse(jackFrost, compendium)).toBe(true);
    });

    test("is no while one of each recipe's ingredients isn't", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(fusion.canFuse(jackFrost, compendium)).toBe(false);
    });

    test("for a special fusion is yes once its recipe is registered", () => {
        const compendium = new Compendium(blackFrost.recipe, vi.fn());

        expect(fusion.canFuse(blackFrost, compendium)).toBe(true);
    });

    test("for a special fusion is no while one ingredient isn't", () => {
        const [, ...others] = blackFrost.recipe;
        const compendium = new Compendium(others, vi.fn());

        expect(fusion.canFuse(blackFrost, compendium)).toBe(false);
    });
});

describe("the base game's recipes", () => {
    test("are as many as the second site counts without DLC", async () => {
        const personas = await loadPersonasFromYAML();
        const fusable = [...personas.values()].filter((p) => !p.isDLC);
        const fusion = new NormalFusion(chart, fusable);

        const countFor = (persona) =>
            fusion.recipesFor(personas.get(persona.name)).length;

        expect(countFor(fixture.pixie)).toBe(1);
        expect(countFor(fixture.omoikane)).toBe(7);
        expect(countFor(fixture.forneus)).toBe(8);
        expect(countFor(fixture.jackFrost)).toBe(14);
    });
});

describe("the base game's special recipes", () => {
    test("use no DLC Persona", async () => {
        const personas = await loadPersonasFromYAML();

        const specials = [...personas.values()].filter(
            (persona) => persona.isSpecialFusion,
        );
        const names = specials.flatMap((persona) => persona.recipe);
        const ingredients = names.map((name) => personas.get(name));

        expect(specials).toHaveLength(20);
        expect(ingredients).toHaveLength(81);
        expect(ingredients.filter((persona) => persona.isDLC)).toEqual([]);
    });
});
