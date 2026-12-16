import { describe, it, expect } from "vitest";

import { arcanaNamed } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";
import { PersonaFilter } from "@js/persona/filter.js";

import * as raw from "./early_game.js";

const personas = [raw.orpheus, raw.pixie, raw.nekomata, raw.jackFrost].map(
  Persona.fromYAML,
);

const [orpheus, pixie] = personas;
const magician = arcanaNamed("Magician");

function namesShown(filter) {
  return personas
    .filter((persona) => filter.shows(persona))
    .map((persona) => persona.name);
}

describe("PersonaFilter", () => {
  it("shows every Persona with nothing set", () => {
    const filter = new PersonaFilter();

    expect(namesShown(filter)).toEqual(personas.map((p) => p.name));
  });

  it("finds a Persona by part of its name, in any case", () => {
    const filter = new PersonaFilter({ search: "FROST" });

    expect(namesShown(filter)).toEqual(["Jack Frost"]);
  });

  it("finds a Persona by a skill it learns", () => {
    const filter = new PersonaFilter({ search: "zio" });

    expect(namesShown(filter)).toEqual(["Pixie"]);
    expect(filter.skillsFound(pixie)).toEqual([{ name: "Zio", level: 4 }]);
  });

  it("gives no skills for a Persona found by its name", () => {
    const filter = new PersonaFilter({ search: "orph" });

    expect(namesShown(filter)).toEqual(["Orpheus"]);
    expect(filter.skillsFound(orpheus)).toEqual([]);
  });

  it("shows only the Arcana picked", () => {
    const filter = new PersonaFilter({ arcana: magician });

    expect(namesShown(filter)).toEqual(["Nekomata", "Jack Frost"]);
  });

  it("searches only the Arcana picked", () => {
    const everywhere = new PersonaFilter({ search: "agi" });
    const inMagician = new PersonaFilter({ search: "agi", arcana: magician });

    expect(namesShown(everywhere)).toEqual(["Orpheus", "Nekomata"]);
    expect(namesShown(inMagician)).toEqual(["Nekomata"]);
  });
});
