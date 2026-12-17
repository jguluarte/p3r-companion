import { describe, expect, test } from "vitest";

import { skillNamed } from "@js/skill/skill.js";
import { arcanaNamed } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";
import { PersonaFilter } from "@js/persona/filter.svelte.js";

import * as raw from "./personas.js";

const orpheus = Persona.fromYAML(raw.orpheus);
const pixie = Persona.fromYAML(raw.pixie);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);

const personas = [orpheus, pixie, nekomata, jackFrost];
const magician = arcanaNamed("Magician");

const namesShown = (filter) => {
  const shown = personas.filter((persona) => filter.shows(persona));

  return shown.map((persona) => persona.name);
};

describe("the Persona filter", () => {
  test("shows every Persona with nothing set", () => {
    const filter = new PersonaFilter();

    expect(namesShown(filter)).toEqual([
      "Orpheus",
      "Pixie",
      "Nekomata",
      "Jack Frost",
    ]);
  });

  test("shows only the Arcana picked", () => {
    const filter = new PersonaFilter();

    filter.arcana = magician;

    expect(namesShown(filter)).toEqual(["Nekomata", "Jack Frost"]);
  });
});

describe("searching", () => {
  test("finds a Persona by part of its name, in any case", () => {
    const filter = new PersonaFilter();

    filter.search = "FROST";

    expect(namesShown(filter)).toEqual(["Jack Frost"]);
  });

  test("finds a Persona by a skill it learns", () => {
    const filter = new PersonaFilter();

    filter.search = "zio";

    const zio = { skill: skillNamed("Zio"), level: 4 };

    expect(namesShown(filter)).toEqual(["Pixie"]);
    expect(filter.skillsFound(pixie)).toEqual([zio]);
  });

  test("finds no skills for a Persona found by its name", () => {
    const filter = new PersonaFilter();

    filter.search = "orph";

    expect(namesShown(filter)).toEqual(["Orpheus"]);
    expect(filter.skillsFound(orpheus)).toEqual([]);
  });

  test("searches only the Arcana picked", () => {
    const filter = new PersonaFilter();

    filter.search = "agi";
    filter.arcana = magician;

    expect(namesShown(filter)).toEqual(["Nekomata"]);
  });
});
