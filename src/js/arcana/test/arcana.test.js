import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(Arcana.fromYAML({ name: "magician" }).name).toBe("magician");
    });

    test("holds the character of its Social Bond", () => {
        const fool = Arcana.fromYAML({ name: "fool", character: "S.E.E.S." });

        expect(fool.character).toBe("S.E.E.S.");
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

describe("the Arcana loaded from arcana.yaml", () => {
    test("are every Arcana in it, by name, in its order", async () => {
        const names = jsyaml.load(arcanaYaml).map(({ name }) => name);

        const arcana = await loadArcanaFromYAML();

        expect([...arcana.keys()]).toEqual(names);
    });

    test("hold each Arcana under its name", async () => {
        const magician = new Arcana({ name: "magician" });

        const arcana = await loadArcanaFromYAML();

        expect(arcana.get("magician")).toEqual(magician);
    });
});
