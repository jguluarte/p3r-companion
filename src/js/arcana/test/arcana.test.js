import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

describe("an Arcana", () => {
  test("is the one Arcana of its name", () => {
    expect(new Arcana("Magician")).toBe(new Arcana("Magician"));
  });

  test("has its name and colour from arcana.yaml", () => {
    const magician = new Arcana("Magician");

    expect(magician.name).toBe("Magician");
    expect(magician.color).toBe("#d5be51");
  });

  test("throws on a name the game doesn't have", () => {
    expect(() => new Arcana("Joker")).toThrow(UnknownArcana);
  });
});

describe("an Arcana's YAML", () => {
  test("throws without a colour", () => {
    const magician = { name: "Magician" };

    expect(() => Arcana.fromYAML(magician)).toThrow(ZodError);
  });

  test("throws on a colour that isn't hex", () => {
    const magician = { name: "Magician", color: "oklch(0.8 0.13 97)" };

    expect(() => Arcana.fromYAML(magician)).toThrow(ZodError);
  });
});
