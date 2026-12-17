import { describe, expect, test } from "vitest";

import { ALL_PERSONAS } from "@js/persona/persona.js";

describe("personas.yaml", () => {
  test("loads every Persona", () => {
    expect(ALL_PERSONAS).toHaveLength(194);
  });

  test("gives each special Persona, and only those, a recipe", () => {
    const withRecipe = ALL_PERSONAS.filter((persona) => persona.recipe);
    const special = ALL_PERSONAS.filter((persona) => persona.isSpecial);

    expect(withRecipe).toEqual(special);
    expect(special).toHaveLength(20);
  });
});
