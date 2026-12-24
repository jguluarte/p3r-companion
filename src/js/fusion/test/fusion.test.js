import { describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { Persona } from "@js/persona/persona.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import * as fixture from "@js/persona/test/fixtures.js";

describe("a pair of Personas", () => {
    test("makes the lowest of the chart's Arcana at or above its level", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const fusion = new NormalFusion([pixie, nekomata, omoikane, jackFrost]);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });

    test("with an even sum has its average plus one as its level", () => {
        const { nekomata, silky, tamLin, forneus } = fixture;
        const fusion = new NormalFusion([nekomata, silky, tamLin, forneus]);

        // (3 + 7) / 2 + 1 = 6: Silky's 5 is below it, Tam Lin's 13 above
        expect(fusion.recipesFor(tamLin)).toEqual([[nekomata, forneus]]);
    });

    test("makes the highest of the chart's Arcana when above them all", () => {
        const { pixie, nekomata, omoikane } = fixture;
        const fusion = new NormalFusion([pixie, nekomata, omoikane]);

        expect(fusion.recipesFor(nekomata)).toEqual([[pixie, omoikane]]);
    });

    test("of one Arcana makes the highest of it at or below its level", () => {
        const { pixie, silky, tamLin } = fixture;
        const fusion = new NormalFusion([pixie, silky, tamLin]);

        expect(fusion.recipesFor(silky)).toEqual([[pixie, tamLin]]);
    });

    test("of one Arcana steps down past either of the pair", () => {
        const { pixie, silky, tamLin } = fixture;
        const fusion = new NormalFusion([pixie, silky, tamLin]);

        expect(fusion.recipesFor(pixie)).toEqual([[silky, tamLin]]);
    });

    test("makes a special fusion only from its recipe", () => {
        const { pixie, omoikane } = fixture;
        const recipe = [fixture.silky.name, fixture.forneus.name];
        const raw = { ...fixture.raw.jackFrost, recipe };
        const jackFrost = Persona.fromYAML(raw);
        const fusion = new NormalFusion([pixie, omoikane, jackFrost]);

        expect(fusion.recipesFor(jackFrost)).toEqual([]);
    });

    test("makes its special fusion where it is a special recipe", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(personas);

        expect(fusion.recipesFor(blackFrost)).toEqual([[pixie, omoikane]]);
        expect(fusion.recipesFor(jackFrost)).toEqual([]);
    });

    test("still fuses where it is only part of a special recipe", () => {
        const { pixie, silky, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, silky.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(personas);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
    });
});

describe("the recipes using a Persona", () => {
    test("hold each partner and result the recipes for a Persona hold", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const fusion = new NormalFusion([pixie, nekomata, omoikane, jackFrost]);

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
        const fusion = new NormalFusion([pixie, nekomata, omoikane, jackFrost]);

        expect(fusion.recipesUsing(nekomata)).toEqual([]);
    });

    test("include the special fusion two ingredients make", () => {
        const { pixie, omoikane, jackFrost } = fixture;
        const recipe = [pixie.name, omoikane.name];
        const raw = { ...fixture.raw.blackFrost, recipe };
        const blackFrost = Persona.fromYAML(raw);
        const personas = [pixie, omoikane, jackFrost, blackFrost];
        const fusion = new NormalFusion(personas);

        expect(fusion.recipesUsing(pixie)).toEqual([
            { partner: omoikane, result: blackFrost },
        ]);
    });

    test("include a special fusion's", () => {
        const { omoikane, jackFrost, blackFrost } = fixture;
        const fusion = new NormalFusion([omoikane, jackFrost, blackFrost]);

        expect(fusion.recipesUsing(blackFrost)).toEqual([
            { partner: jackFrost, result: omoikane },
        ]);
    });
});

describe("the base game's recipes", () => {
    const game = Game.new();

    const countFor = (persona) =>
        game.normalFusion.recipesFor(game.persona(persona.name)).length;

    test("are as many as the second site counts without DLC", () => {
        expect(countFor(fixture.pixie)).toBe(1);
        expect(countFor(fixture.omoikane)).toBe(7);
        expect(countFor(fixture.forneus)).toBe(8);
        expect(countFor(fixture.jackFrost)).toBe(14);
    });
});

describe("the base game's special recipes", () => {
    const game = Game.new();

    const specials = game.personas.filter((persona) => persona.isSpecialFusion);
    const ingredients = specials.flatMap((persona) =>
        game.ingredientsOf(persona),
    );

    test("use no DLC Persona", () => {
        expect(specials).toHaveLength(20);
        expect(ingredients).toHaveLength(81);
        expect(ingredients.filter((persona) => persona.isDLC)).toEqual([]);
    });
});
