import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import personasYaml from "@data/personas.yaml?raw";

import { Persona } from "@js/persona/persona.js";

describe("personas.yaml", () => {
  test("loads every Persona", () => {
    const personas = jsyaml.load(personasYaml).map(Persona.fromYAML);

    expect(personas).toHaveLength(194);
  });
});
