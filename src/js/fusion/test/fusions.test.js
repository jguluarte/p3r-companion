import { describe, expect, test } from "vitest";

import { Persona } from "@js/persona/persona.js";
import { Fusions } from "@js/fusion/fusions.js";

import * as raw from "@js/persona/test/personas.js";

const orpheus = Persona.fromYAML(raw.orpheus);
const apsaras = Persona.fromYAML(raw.apsaras);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);

const names = (personas) => personas.map((persona) => persona.name);

describe("the fusions of some Personas", () => {
  test("list the pairs making a Persona", () => {
    const fusions = new Fusions([orpheus, apsaras, nekomata, jackFrost]);

    const making = fusions.making(nekomata);

    expect(making).toHaveLength(1);
    expect(names(making[0].ingredients)).toEqual(["Orpheus", "Apsaras"]);
  });
});
