import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { UnknownSkill, skillNamed } from "@js/skill/skill.js";
import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";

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

  test("has its stats", () => {
    const pixie = Persona.fromYAML(raw.pixie);

    expect(pixie.stats).toEqual({
      strength: 2,
      magic: 2,
      endurance: 2,
      agility: 4,
      luck: 3,
    });
  });

  test("throws without a stat", () => {
    const { luck, ...stats } = raw.pixie.stats;
    const pixie = { ...raw.pixie, stats };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("throws on a stat over 99", () => {
    const stats = { ...raw.pixie.stats, luck: 100 };
    const pixie = { ...raw.pixie, stats };

    expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
  });

  test("has an address made of its name", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.slug).toBe("jack-frost");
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

describe("a special Persona's recipe", () => {
  test("names the Personas it's made from", () => {
    const fortuna = Persona.fromYAML(raw.fortuna);

    expect(fortuna.recipe).toEqual(["Angel", "Silky", "Unicorn"]);
  });

  test("throws on a Persona the game doesn't have", () => {
    const fortuna = { ...raw.fortuna, recipe: ["Angel", "Silky", "Joker"] };

    expect(() => Persona.fromYAML(fortuna)).toThrow(ZodError);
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

describe("a Persona's skills", () => {
  test("each is a skill and the level it's learned at", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.skills).toEqual([
      { skill: skillNamed("Bufu"), level: 8 },
      { skill: skillNamed("Mabufu"), level: 10 },
    ]);
  });

  test("throws on a skill the game doesn't have", () => {
    const skills = [{ skill: "Bufu Prime", level: 8 }];
    const jackFrost = { ...raw.jackFrost, skills };

    expect(() => Persona.fromYAML(jackFrost)).toThrow(UnknownSkill);
  });

  test("one at or under its own level is known from the start", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);
    const [bufu, mabufu] = jackFrost.skills;

    expect(jackFrost.isInnate(bufu)).toBe(true);
    expect(jackFrost.isInnate(mabufu)).toBe(false);
  });
});

describe("a Persona's Theurgy", () => {
  test("is a skill", () => {
    const orpheus = Persona.fromYAML(raw.orpheus);

    expect(orpheus.theurgy).toBe(skillNamed("Cadenza"));
  });

  test("is missing on a Persona without one", () => {
    const pixie = Persona.fromYAML(raw.pixie);

    expect(pixie.theurgy).toBeUndefined();
  });
});

describe("a Persona's heart item", () => {
  test("is named", () => {
    const jackFrost = Persona.fromYAML(raw.jackFrost);

    expect(jackFrost.heartItem).toBe("Frost Cap");
  });

  test("is missing on a Persona without one", () => {
    const pixie = Persona.fromYAML(raw.pixie);

    expect(pixie.heartItem).toBeUndefined();
  });
});
