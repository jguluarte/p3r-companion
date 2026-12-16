import { ZodError } from "zod";
import { describe, it, expect } from "vitest";

import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";

import * as raw from "./early_game.js";

describe("Persona", () => {
  it("has a name, a level and its Arcana", () => {
    const pixie = Persona.fromYAML(raw.pixie);

    expect(pixie.name).toBe("Pixie");
    expect(pixie.level).toBe(2);
    expect(pixie.arcana).toBe(arcanaNamed("Lovers"));
  });

  it("has an affinity for each element it isn't normal to", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.affinities).toEqual({ fire: "weak", ice: "null" });
  });

  it("has each skill with the level it learns it at", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.skills).toEqual([
      { name: "Bufu", level: 8 },
      { name: "Mabufu", level: 10 },
    ]);
  });

  it("knows a skill at its own level from the start", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);
    const [bufu, mabufu] = jackFrost.skills;

    expect(jackFrost.isInnate(bufu)).toBe(true);
    expect(jackFrost.isInnate(mabufu)).toBe(false);
  });

  it("is special when its origin is a special fusion", () => {
    expect(Persona.fromYAML(raw.blackFrost).isSpecial).toBe(true);
    expect(Persona.fromYAML(raw.jackFrost).isSpecial).toBe(false);
  });

  it("names the DLC pack it comes in", () => {
    expect(Persona.fromYAML(raw.arsene).dlc).toBe("p5r-1");
    expect(Persona.fromYAML(raw.pixie).dlc).toBeUndefined();
  });

  it("throws on an Arcana the game doesn't have", () => {
    const pixie = { ...raw.pixie, arcana: "Joker" };

    expect(() => Persona.fromYAML(pixie)).toThrow(UnknownArcana);
  });

  it("throws without a level", () => {
    const { level, ...pixie } = raw.pixie;

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  it("throws on an element the game doesn't have", () => {
    const pixie = { ...raw.pixie, affinities: { sound: "weak" } };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  it("throws on an affinity the game doesn't have", () => {
    const pixie = { ...raw.pixie, affinities: { ice: "absorb" } };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});
