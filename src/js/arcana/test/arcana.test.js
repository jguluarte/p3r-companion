import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
import { MajorArcana } from "@js/arcana/arcana.svelte.js";

describe("an Arcana", () => {
    test("has its name", () => {
        expect(Arcana.fromYAML({ name: "magician" }).name).toBe("magician");
    });
});

describe("an Arcana's YAML", () => {
    test("throws without a name", () => {
        expect(() => Arcana.fromYAML({})).toThrow(ZodError);
    });
});

describe("the Major Arcana", () => {
    test("are every Arcana in arcana.yaml, in its order", () => {
        const names = jsyaml.load(arcanaYaml).map(({ name }) => name);

        const majorArcana = MajorArcana.load();

        expect([...majorArcana].map(({ name }) => name)).toEqual(names);
    });
});
