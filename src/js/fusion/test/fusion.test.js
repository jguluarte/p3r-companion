import { describe, expect, test } from "vitest";

import { Persona } from "@js/persona/persona.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";

const fusion = new NormalFusion(await loadArcanaChartFromYAML());

describe("a pair of Personas", () => {
    test("makes the lowest of the chart's Arcana at or above its level", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];

        expect(fusion.formulaFor(jackFrost, personas)).toEqual([
            [pixie, omoikane],
        ]);
    });

    test("with an even sum has its average plus one as its level", () => {
        const { nekomata, silky, tamLin, forneus } = fixture;
        const personas = [nekomata, silky, tamLin, forneus];

        // (3 + 7) / 2 + 1 = 6: Silky's 5 is below it, Tam Lin's 13 above
        expect(fusion.formulaFor(tamLin, personas)).toEqual([
            [nekomata, forneus],
        ]);
    });

    test("makes the highest of the chart's Arcana when above them all", () => {
        const { pixie, nekomata, omoikane } = fixture;
        const personas = [pixie, nekomata, omoikane];

        expect(fusion.formulaFor(nekomata, personas)).toEqual([
            [pixie, omoikane],
        ]);
    });

    test("of one Arcana makes the highest of it at or below its level", () => {
        const { pixie, silky, tamLin } = fixture;
        const personas = [pixie, silky, tamLin];

        expect(fusion.formulaFor(silky, personas)).toEqual([[pixie, tamLin]]);
    });

    test("of one Arcana steps down past either of the pair", () => {
        const { pixie, silky, tamLin } = fixture;
        const personas = [pixie, silky, tamLin];

        expect(fusion.formulaFor(pixie, personas)).toEqual([[silky, tamLin]]);
    });

    test("makes a special fusion only from its recipe", () => {
        const { pixie, omoikane } = fixture;
        const recipe = [fixture.silky.name, fixture.forneus.name];
        const raw = { ...fixture.raw.jackFrost, recipe };
        const jackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost];

        expect(fusion.formulaFor(jackFrost, personas)).toEqual([]);
    });

    test("makes its special fusion where it is a special recipe", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];

        expect(fusion.formulaFor(blackFrost, personas)).toEqual([
            [pixie, omoikane],
        ]);
        expect(fusion.formulaFor(jackFrost, personas)).toEqual([]);
    });

    test("still fuses where it is only part of a special recipe", () => {
        const { pixie, silky, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, silky.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];

        expect(fusion.formulaFor(jackFrost, personas)).toEqual([
            [pixie, omoikane],
        ]);
    });
});

describe("the recipes using a Persona", () => {
    test("hold each partner and result the formula for a Persona holds", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];

        expect(fusion.formulaFor(jackFrost, personas)).toEqual([
            [pixie, omoikane],
        ]);

        expect(fusion.recipesUsing(pixie, personas)).toEqual([
            { partner: omoikane, result: jackFrost },
        ]);
        expect(fusion.recipesUsing(omoikane, personas)).toEqual([
            { partner: pixie, result: jackFrost },
        ]);
    });

    test("leave out a partner the two make nothing with", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const personas = [pixie, nekomata, omoikane, jackFrost];

        expect(fusion.recipesUsing(nekomata, personas)).toEqual([]);
    });

    test("include the special fusion two ingredients make", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];

        expect(fusion.recipesUsing(pixie, personas)).toEqual([
            { partner: omoikane, result: blackFrost },
        ]);
    });

    test("include a special fusion's", () => {
        const { omoikane, jackFrost, blackFrost } = fixture;
        const personas = [omoikane, jackFrost, blackFrost];

        expect(fusion.recipesUsing(blackFrost, personas)).toEqual([
            { partner: jackFrost, result: omoikane },
        ]);
    });
});

describe("the base game's recipes", () => {
    test("are as many as the second site counts without DLC", async () => {
        const personas = await loadPersonasFromYAML();
        const fusable = [...personas.values()].filter((p) => !p.isDLC);

        const countRecipes = (persona) =>
            fusion.formulaFor(personas.get(persona.name), fusable).length;

        expect(countRecipes(fixture.pixie)).toBe(1);
        expect(countRecipes(fixture.omoikane)).toBe(7);
        expect(countRecipes(fixture.forneus)).toBe(8);
        expect(countRecipes(fixture.jackFrost)).toBe(14);
    });
});

describe("the special recipes", () => {
    test("use no DLC Persona", async () => {
        const personas = await loadPersonasFromYAML();

        const specials = [...personas.values()].filter(
            (persona) => persona.isSpecialFusion,
        );
        const names = specials.flatMap((persona) => persona.recipe);
        const ingredients = names.map((name) => personas.get(name));

        expect(specials).toHaveLength(22);
        expect(ingredients).toHaveLength(90);
        expect(ingredients.filter((persona) => persona.isDLC)).toEqual([]);
    });
});
