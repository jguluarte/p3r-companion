import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { AFFINITY, ELEMENT } from "@constants";
import { Persona } from "@js/persona/persona.js";
import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

import * as fixture from "./fixtures.js";

describe("a Persona", () => {
  test("has a name, a level and its Arcana", () => {
    const pixie = Persona.fromYAML(fixture.pixie);

    expect(pixie.name).toBe("Pixie");
    expect(pixie.level).toBe(2);
    expect(pixie.arcana).toBe(new Arcana("Lovers"));
  });

  test("throws on an Arcana the game doesn't have", () => {
    const pixie = { ...fixture.pixie, arcana: "Joker" };

    expect(() => Persona.fromYAML(pixie)).toThrow(UnknownArcana);
  });

  test("throws without a level", () => {
    const { level, ...pixie } = fixture.pixie;

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});

describe("where a Persona comes from", () => {
  test("a special fusion is special", () => {
    const blackFrost = Persona.fromYAML(fixture.blackFrost);

    expect(blackFrost.isSpecial).toBe(true);
    expect(blackFrost.isDLC).toBe(false);
  });

  test("a DLC pack is DLC", () => {
    const arsene = Persona.fromYAML(fixture.arsene);

    expect(arsene.isDLC).toBe(true);
    expect(arsene.isSpecial).toBe(false);
  });

  test("a normal fusion is neither", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.isSpecial).toBe(false);
    expect(jackFrost.isDLC).toBe(false);
  });
});

describe("a Persona's affinities", () => {
  test("names its affinity to an element", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.affinityTo(ELEMENT.FIRE)).toBe(AFFINITY.WEAK);
    expect(jackFrost.affinityTo(ELEMENT.ICE)).toBe(AFFINITY.NULL);
  });

  test("is normal to an element it has no affinity to", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.affinityTo(ELEMENT.SLASH)).toBe(AFFINITY.NORMAL);
  });

  test("throws on an element the game doesn't have", () => {
    const affinities = { sound: AFFINITY.WEAK };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on an affinity the game doesn't have", () => {
    const affinities = { [ELEMENT.ICE]: "absorb" };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on normal, which the data leaves unsaid", () => {
    const affinities = { [ELEMENT.ICE]: AFFINITY.NORMAL };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});
