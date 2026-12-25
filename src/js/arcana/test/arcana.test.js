import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";

import { raw } from "./fixtures.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(Arcana.fromYAML(raw.fool).name).toBe("fool");
    });

    test("holds the character of its Social Bond", () => {
        const fool = Arcana.fromYAML({ name: "fool", character: "S.E.E.S." });

        expect(fool.character).toBe("S.E.E.S.");
    });

    test("holds the item its Social Bond gives at rank 10", () => {
        expect(Arcana.fromYAML(raw.magician).rewardItem).toBe("Made-up Item");
    });

    test("holds no item when its Social Bond gives none", () => {
        expect(Arcana.fromYAML(raw.fool).rewardItem).toBeUndefined();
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
        const fool = new Arcana(raw.fool);

        const arcana = await loadArcanaFromYAML();

        expect(arcana.get("fool")).toEqual(fool);
    });
});
