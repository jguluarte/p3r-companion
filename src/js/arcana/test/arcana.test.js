import { ZodError } from "zod";
import { describe, it, expect } from "vitest";

import { Arcana, ALL_ARCANA } from "@js/arcana/arcana.js";

describe("Arcana", () => {
  it("has a name and a colour", () => {
    const name = "Magician";
    const color = "oklch(0.8 0.13 97)";

    const magician = Arcana.fromYAML({ name, color });

    expect(magician.name).toBe(name);
    expect(magician.color).toBe(color);
  });

  it("throws without a colour", () => {
    const magician = { name: "Magician" };

    expect(() => Arcana.fromYAML(magician)).toThrow(ZodError);
  });
});

describe("ALL_ARCANA", () => {
  it("holds the 22 in the game's order", () => {
    expect(ALL_ARCANA).toHaveLength(22);
    expect(ALL_ARCANA[0].name).toBe("Fool");
    expect(ALL_ARCANA[1].name).toBe("Magician");
  });
});
