import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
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
    test("has its Arcana and the character its Arcana's entry names", () => {
        expect(fixture.fool.arcana.name).toBe("fool");
        expect(fixture.fool.character).toBe("S.E.E.S.");
    });
});

describe("a Social Bond's rank-ups", () => {
    test("are the Schedule's lines of its Arcana that carry a rank", () => {
        const arcana = new Arcana({ name: "fool" });
        const schedule = [
            foolRank1,
            foolStory,
            kazushi,
            goIntoBookworms,
            wildDuckBurger,
            foolRank2,
        ];

        const fool = new SocialBond(arcana, schedule);

        expect(fool.rankUps).toEqual([foolRank1, foolRank2]);
    });
});

describe("every Social Bond", () => {
    test("comes from an Arcana's entry, in arcana.yaml's order", () => {
        const entries = jsyaml.load(arcanaYaml).filter((e) => e.character);
        const names = entries.map(({ name }) => name);

        const bonds = SocialBond.every([]);

        expect(bonds.map(({ arcana }) => arcana.name)).toEqual(names);
    });
});
