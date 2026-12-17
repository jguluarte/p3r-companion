import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

describe("an Arcana", () => {
  test("is the one Arcana of its name", () => {
    expect(new Arcana("Magician")).toBe(new Arcana("Magician"));
  });

  test("throws on a name the game doesn't have", () => {
    expect(() => new Arcana("Joker")).toThrow(UnknownArcana);
  });
});

describe("an Arcana's YAML", () => {
  test("throws without a name", () => {
    expect(() => Arcana.fromYAML({})).toThrow(ZodError);
  });
});
