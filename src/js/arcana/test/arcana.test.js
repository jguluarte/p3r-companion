import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import {
    Arcana,
    arcanaNamed,
    everyArcana,
    UnknownArcana,
} from "@js/arcana/arcana.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(arcanaNamed("magician").name).toBe("magician");
    });

    test("is the one Arcana of its name", () => {
        expect(arcanaNamed("magician")).toBe(arcanaNamed("magician"));
    });

    test("throws on a name the game doesn't have", () => {
        expect(() => arcanaNamed("joker")).toThrow(UnknownArcana);
    });

    test("holds the character its entry names", () => {
        expect(arcanaNamed("fool").character).toBe("S.E.E.S.");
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

        expect(everyArcana().map(({ name }) => name)).toEqual(names);
    });
});
