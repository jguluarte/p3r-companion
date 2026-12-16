import { ZodError } from "zod";
import { describe, it, expect } from "vitest";

import { ALL_ARCANA } from "@js/arcana/arcana.js";
import { Persona, personasOf } from "@js/persona/persona.js";

const magician = ALL_ARCANA.find((arcana) => arcana.name === "Magician");

describe("Persona", () => {
  it("has a name, a level and its Arcana", () => {
    const name = "Nekomata";
    const level = 3;

    const nekomata = Persona.fromYAML({ name, level, arcana: magician.name });

    expect(nekomata.name).toBe(name);
    expect(nekomata.level).toBe(level);
    expect(nekomata.arcana).toBe(magician);
  });

  it("throws on an Arcana the game doesn't have", () => {
    const nekomata = { name: "Nekomata", level: 3, arcana: "Joker" };

    expect(() => Persona.fromYAML(nekomata)).toThrow(ZodError);
  });

  it("throws without a level", () => {
    const nekomata = { name: "Nekomata", arcana: "Magician" };

    expect(() => Persona.fromYAML(nekomata)).toThrow(ZodError);
  });
});

describe("personasOf", () => {
  const personas = personasOf(magician);
  const levels = personas.map((persona) => persona.level);

  it("holds only that Arcana's Personas", () => {
    const arcanas = new Set(personas.map((persona) => persona.arcana));

    expect(arcanas).toEqual(new Set([magician]));
  });

  it("lists them by level", () => {
    expect(levels).toEqual(levels.toSorted((a, b) => a - b));
  });
});
