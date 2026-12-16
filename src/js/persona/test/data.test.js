import jsyaml from "js-yaml";
import { describe, it, expect } from "vitest";

import personasYaml from "@data/personas.yaml?raw";
import { Persona } from "@js/persona/persona.js";

const entries = jsyaml.load(personasYaml);

describe("personas.yaml", () => {
  it("reads every entry as a Persona without error", () => {
    expect(() => entries.map(Persona.fromYAML)).not.toThrow();
  });

  it("names each Persona once", () => {
    const names = entries.map((entry) => entry.name);

    expect(new Set(names).size).toBe(names.length);
  });
});
