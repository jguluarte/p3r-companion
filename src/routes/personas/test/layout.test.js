import { describe, expect, test } from "vitest";

import { load } from "../+layout.js";

describe("the Personas pages", () => {
  test("load every Persona in personas.yaml", () => {
    const { personas } = load();

    expect(personas).toHaveLength(194);
  });
});
