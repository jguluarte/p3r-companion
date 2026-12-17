import { describe, expect, test } from "vitest";

import { Persona } from "@js/persona/persona.js";

describe("personas.yaml", () => {
  test("loads every Persona", () => {
    expect(Persona.all).toHaveLength(194);
  });
});
