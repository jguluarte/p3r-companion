import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { AFFINITY, ELEMENT, FUSION, TAG } from "@constants";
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

describe("a Persona's fusion", () => {
  test("is normal where the data leaves it unsaid", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.fusionType).toBe(FUSION.NORMAL);
  });

  test("is special where the data says so", () => {
    const blackFrost = Persona.fromYAML(fixture.blackFrost);

    expect(blackFrost.fusionType).toBe(FUSION.SPECIAL);
  });
});

describe("a Persona's tags", () => {
  test("a special fusion is tagged special", () => {
    const blackFrost = Persona.fromYAML(fixture.blackFrost);

    expect(blackFrost.hasTags()).toBe(true);
    expect(blackFrost.tags).toEqual([TAG.SPECIAL]);
  });

  test("a DLC Persona is tagged DLC", () => {
    const arsene = Persona.fromYAML(fixture.arsene);

    expect(arsene.hasTags()).toBe(true);
    expect(arsene.tags).toEqual([TAG.DLC]);
  });

  test("a normal fusion has none", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.hasTags()).toBe(false);
    expect(jackFrost.tags).toEqual([]);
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
    const affinities = { sound: AFFINITY.WEAK.name };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on an affinity the game doesn't have", () => {
    const affinities = { [ELEMENT.ICE.name]: "absorb" };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on normal, which the data leaves unsaid", () => {
    const affinities = { [ELEMENT.ICE.name]: AFFINITY.NORMAL.name };
    const pixie = { ...fixture.pixie, affinities };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });
});
