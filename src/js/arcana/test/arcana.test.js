import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(new Arcana({ name: "magician" }).name).toBe("magician");
    });

    test("is the one Arcana of its name", () => {
        const magician = { name: "magician" };

        expect(new Arcana(magician)).toBe(new Arcana(magician));
    });

    test("throws on a name the game doesn't have", () => {
        expect(() => new Arcana({ name: "joker" })).toThrow(UnknownArcana);
    });

    test("holds the character its entry names", () => {
        expect(new Arcana({ name: "fool" }).character).toBe("S.E.E.S.");
    });
});

describe("an Arcana's YAML", () => {
    test("throws without a name", () => {
        expect(() => Arcana.fromYAML({})).toThrow(ZodError);
    });

    test("throws on a misspelled key", () => {
        const fool = { name: "fool", charcter: "S.E.E.S." };

        expect(() => Arcana.fromYAML(fool)).toThrow(ZodError);
    });
});

describe("every Arcana", () => {
    test("comes in arcana.yaml's order", () => {
        const names = jsyaml.load(arcanaYaml).map(({ name }) => name);

        expect(Arcana.every().map(({ name }) => name)).toEqual(names);
    });
});
