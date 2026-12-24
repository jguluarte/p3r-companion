import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(new Arcana("magician").name).toBe("magician");
    });

    test("is the one Arcana of its name", () => {
        expect(new Arcana("magician")).toBe(new Arcana("magician"));
    });

    test("throws on a name the game doesn't have", () => {
        expect(() => new Arcana("joker")).toThrow(UnknownArcana);
    });

    test("holds the Social Bond its entry gives", () => {
        const bond = { character: "S.E.E.S." };

        expect(new Arcana("fool").socialBond).toEqual(bond);
    });
});

describe("an Arcana's YAML", () => {
    test("throws without a name", () => {
        expect(() => Arcana.fromYAML({})).toThrow(ZodError);
    });

    test("throws on a Social Bond without its character", () => {
        const fool = { name: "fool", social_bond: {} };

        expect(() => Arcana.fromYAML(fool)).toThrow(ZodError);
    });

    test("throws on a key it doesn't take", () => {
        const fool = { name: "fool", socialBond: { character: "S.E.E.S." } };

        expect(() => Arcana.fromYAML(fool)).toThrow(ZodError);
    });
});

describe("every Arcana", () => {
    test("comes in arcana.yaml's order", () => {
        const names = jsyaml.load(arcanaYaml).map(({ name }) => name);

        expect(Arcana.every().map(({ name }) => name)).toEqual(names);
    });
});
