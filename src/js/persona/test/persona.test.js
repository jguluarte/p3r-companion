import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";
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

describe("whether a Persona is a special fusion", () => {
  test("it is where its fusion is special", () => {
    const blackFrost = Persona.fromYAML(fixture.blackFrost);

    expect(blackFrost.isSpecialFusion).toBe(true);
  });

  test("it isn't where its fusion is normal", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.isSpecialFusion).toBe(false);
  });
});

describe("whether a Persona is DLC", () => {
  test("it is where the data names its pack", () => {
    const arsene = Persona.fromYAML(fixture.arsene);

    expect(arsene.isDLC).toBe(true);
  });

  test("it isn't where the data leaves the pack unsaid", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect(jackFrost.isDLC).toBe(false);
  });
});

describe("a Persona's stats", () => {
  test("hold the data's value for a stat", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);
    const magic = fixture.jackFrost.stats[STAT.MAGIC.name];

    expect(jackFrost.stats.get(STAT.MAGIC)).toBe(magic);
  });

  test("come in the game's order", () => {
    const jackFrost = Persona.fromYAML(fixture.jackFrost);

    expect([...jackFrost.stats.keys()]).toEqual(Object.values(STAT));
  });

  test("are refused with one missing", () => {
    const stats = { ...fixture.pixie.stats };
    delete stats[STAT.LUCK.name];
    const pixie = { ...fixture.pixie, stats };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("are refused with one over 99", () => {
    const stats = { ...fixture.pixie.stats, [STAT.LUCK.name]: 100 };
    const pixie = { ...fixture.pixie, stats };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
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
});
