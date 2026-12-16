import { ZodError } from "zod";
import { describe, it, expect } from "vitest";

import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import { Persona, personasOf } from "@js/persona/persona.js";

const magician = arcanaNamed("Magician");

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

    expect(() => Persona.fromYAML(nekomata)).toThrow(UnknownArcana);
  });

  it("throws without a level", () => {
    const nekomata = { name: "Nekomata", arcana: "Magician" };

    expect(() => Persona.fromYAML(nekomata)).toThrow(ZodError);
  });
});

describe("personasOf", () => {
  it("gives that Arcana's Personas by level", () => {
    const personas = [
      { name: "Jack Frost", level: 8, arcana: "Magician" },
      { name: "Orpheus", level: 1, arcana: "Fool" },
      { name: "Nekomata", level: 3, arcana: "Magician" },
    ].map(Persona.fromYAML);

    const names = personasOf(magician, personas).map((persona) => persona.name);

    expect(names).toEqual(["Nekomata", "Jack Frost"]);
  });
});
