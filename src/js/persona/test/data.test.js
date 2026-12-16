import { describe, it, expect } from "vitest";

import { ALL_PERSONAS } from "@js/persona/persona.js";

describe("personas.yaml", () => {
  it("loads every Persona", () => {
    expect(ALL_PERSONAS.length).toBeGreaterThan(0);
  });

  it("names each Persona once", () => {
    const names = ALL_PERSONAS.map((persona) => persona.name);

    expect(new Set(names).size).toBe(names.length);
  });
});
