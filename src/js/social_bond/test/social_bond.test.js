import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { SocialBond } from "@js/social_bond/social_bond.js";
import {
    kazushi,
    foolStory,
    foolRank1,
    foolRank2,
    wildDuckBurger,
    goIntoBookworms,
} from "@js/schedule/test/fixtures.js";

import * as fixture from "./fixtures.js";

describe("a Social Bond", () => {
    test("has its Arcana, its character and its rank 10 reward", () => {
        expect(fixture.fool.arcana.name).toBe("fool");
        expect(fixture.fool.character).toBe("S.E.E.S.");
        expect(fixture.fool.reward).toEqual({ persona: "Black Frost" });
    });

    test("may have an item its rank 10 reward also gives", () => {
        expect(fixture.magician.reward.item).toBe("Made-up Item");
    });

    test("throws on an Arcana the game doesn't have", () => {
        const fool = { ...fixture.raw.fool, arcana: "joker" };

        expect(() => SocialBond.fromYAML(fool, [])).toThrow(ZodError);
    });

    test("throws without its character", () => {
        const { character, ...fool } = fixture.raw.fool;

        expect(() => SocialBond.fromYAML(fool, [])).toThrow(ZodError);
    });
});

describe("a Social Bond's rank-ups", () => {
    test("are the Schedule's lines of its Arcana that carry a rank", () => {
        const schedule = [
            foolRank1,
            foolStory,
            kazushi,
            goIntoBookworms,
            wildDuckBurger,
            foolRank2,
        ];

        const fool = SocialBond.fromYAML(fixture.raw.fool, schedule);

        expect(fool.rankUps).toEqual([foolRank1, foolRank2]);
    });
});
