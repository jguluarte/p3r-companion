import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import {
  Arcana,
  ALL_ARCANA,
  UnknownArcana,
  arcanaNamed,
} from "@js/arcana/arcana.js";

describe("Arcana", () => {
  test("has a name and a colour", () => {
    const name = "Magician";
    const color = "oklch(0.8 0.13 97)";

    const magician = Arcana.fromYAML({ name, color });

    expect(magician.name).toBe(name);
    expect(magician.color).toBe(color);
  });

  test("throws without a colour", () => {
    const magician = { name: "Magician" };

    expect(() => Arcana.fromYAML(magician)).toThrow(ZodError);
  });
});

describe("ALL_ARCANA", () => {
  test("holds 22, with Fool first and Magician second", () => {
    expect(ALL_ARCANA).toHaveLength(22);
    expect(ALL_ARCANA[0].name).toBe("Fool");
    expect(ALL_ARCANA[1].name).toBe("Magician");
  });
});

describe("arcanaNamed", () => {
  test("finds the Arcana in ALL_ARCANA", () => {
    expect(arcanaNamed("Magician")).toBe(ALL_ARCANA[1]);
  });

  test("throws on a name the game doesn't have", () => {
    expect(() => arcanaNamed("Joker")).toThrow(UnknownArcana);
  });
});
