import { describe, expect, test } from "vitest";

import { ALL_PERSONAS } from "@js/persona/persona.js";

describe("personas.yaml", () => {
  test("loads every Persona", () => {
    expect(ALL_PERSONAS).toHaveLength(194);
  });
});
