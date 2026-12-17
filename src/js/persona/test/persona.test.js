import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import {
  Persona,
  ALL_PERSONAS,
  UnknownPersona,
  personaNamed,
} from "@js/persona/persona.js";

import * as raw from "./personas.js";

describe("a Persona", () => {
  test("has a name, a level and its Arcana", () => {
    const pixie = Persona.fromYAML(raw.pixie);

    expect(pixie.name).toBe("Pixie");
    expect(pixie.level).toBe(2);
    expect(pixie.arcana).toBe(arcanaNamed("Lovers"));
  });

  test("throws on an Arcana the game doesn't have", () => {
    const pixie = { ...raw.pixie, arcana: "Joker" };

    expect(() => Persona.fromYAML(pixie)).toThrow(UnknownArcana);
  });

  test("throws without a level", () => {
    const { level, ...pixie } = raw.pixie;

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});

describe("where a Persona comes from", () => {
  test("a special fusion is special", () => {
    const blackFrost = Persona.fromYAML(raw.blackFrost);

    expect(blackFrost.isSpecial).toBe(true);
    expect(blackFrost.isDLC).toBe(false);
  });

  test("a DLC pack is DLC", () => {
    const arsene = Persona.fromYAML(raw.arsene);

    expect(arsene.isDLC).toBe(true);
    expect(arsene.isSpecial).toBe(false);
  });

  test("a normal fusion is neither", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.isSpecial).toBe(false);
    expect(jackFrost.isDLC).toBe(false);
  });
});

describe("a Persona's affinities", () => {
  test("names its affinity to an element", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.affinityTo("fire")).toBe("weak");
    expect(jackFrost.affinityTo("ice")).toBe("null");
  });

  test("is normal to an element it has no affinity to", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.affinityTo("slash")).toBe("normal");
  });

  test("throws on an element the game doesn't have", () => {
    const pixie = { ...raw.pixie, affinities: { sound: "weak" } };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on an affinity the game doesn't have", () => {
    const pixie = { ...raw.pixie, affinities: { ice: "absorb" } };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on normal, which the data leaves unsaid", () => {
    const pixie = { ...raw.pixie, affinities: { ice: "normal" } };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});

describe("personaNamed", () => {
  test("finds the Persona in ALL_PERSONAS", () => {
    const slime = personaNamed("Slime");

    expect(slime.name).toBe("Slime");
    expect(ALL_PERSONAS).toContain(slime);
  });

  test("throws on a name the game doesn't have", () => {
    expect(() => personaNamed("Slyme")).toThrow(UnknownPersona);
  });
});
