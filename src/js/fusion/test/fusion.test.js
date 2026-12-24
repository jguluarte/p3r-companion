import { describe, expect, test } from "vitest";

import { FUSION } from "@constants";
import { Game } from "@js/core/game.svelte.js";
import { Persona } from "@js/persona/persona.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import * as fixture from "@js/persona/test/fixtures.js";

import sample from "../../../../legacy/data/check/recipes_sample.json";

describe("a pair of Personas", () => {
    test("makes the lowest of the chart's Arcana at or above its level", () => {
        const { pixie, nekomata, omoikane, jackFrost } = fixture;
        const fusion = new NormalFusion([pixie, nekomata, omoikane, jackFrost]);

        expect(fusion.recipesFor(jackFrost)).toEqual([[pixie, omoikane]]);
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

    test("never makes a special fusion", () => {
        const { pixie, omoikane } = fixture;
        const raw = { ...fixture.raw.jackFrost, fusion: FUSION.special };
        const jackFrost = Persona.fromYAML(raw);
        const fusion = new NormalFusion([pixie, omoikane, jackFrost]);

        expect(fusion.recipesFor(jackFrost)).toEqual([]);
    });
});

describe("the base game's recipes, against the sites' sample", () => {
    const game = Game.new();
    const { normalFusion } = game;

    const namesOf = (pair) => pair.map((persona) => persona.name).toSorted();

    const recipesFor = (name) =>
        normalFusion.recipesFor(game.persona(name)).map(namesOf);

    test("include each recipe the sites list", () => {
        for (const [name, found] of Object.entries(sample)) {
            const recipes = recipesFor(name);
            const listed = [...found.recipes, ...(found.recipes2 ?? [])];

            for (const pair of listed) {
                expect.soft(recipes, name).toContainEqual(pair.toSorted());
            }
        }
    });

    test("are as many as the second site counts without DLC", () => {
        const counted = Object.entries(sample).filter(([, found]) =>
            Number.isInteger(found.total2_nondlc_stated),
        );

        for (const [name, found] of counted) {
            const count = found.total2_nondlc_stated;

            expect.soft(recipesFor(name), name).toHaveLength(count);
        }
    });
});
