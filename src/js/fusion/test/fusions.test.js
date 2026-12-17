import { describe, expect, test } from "vitest";

import { Persona } from "@js/persona/persona.js";
import { Fusions } from "@js/fusion/fusions.js";

import * as raw from "@js/persona/test/personas.js";

const pixie = Persona.fromYAML(raw.pixie);
const orpheus = Persona.fromYAML(raw.orpheus);
const apsaras = Persona.fromYAML(raw.apsaras);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);

const angel = Persona.fromYAML(raw.angel);
const silky = Persona.fromYAML(raw.silky);
const unicorn = Persona.fromYAML(raw.unicorn);
const fortuna = Persona.fromYAML(raw.fortuna);

const names = (personas) => personas.map((persona) => persona.name);

describe("the fusions of some Personas", () => {
  test("list the pairs making a Persona", () => {
    const fusions = new Fusions([orpheus, apsaras, nekomata, jackFrost]);

    const making = fusions.making(nekomata);

    expect(making).toHaveLength(1);
    expect(names(making[0].ingredients)).toEqual(["Orpheus", "Apsaras"]);
  });

  test("list a special Persona's recipe as the one way to make it", () => {
    const fusions = new Fusions([angel, silky, unicorn, fortuna]);

    expect(fusions.making(fortuna)).toHaveLength(1);
  });

  test("make only the special Persona from a pair that is its recipe", () => {
    const pairRecipe = { ...raw.fortuna, recipe: ["Orpheus", "Pixie"] };
    const pairFortuna = Persona.fromYAML(pairRecipe);

    const fusions = new Fusions([orpheus, pixie, angel, pairFortuna]);

    expect(fusions.making(pairFortuna)).toHaveLength(1);
    expect(fusions.making(angel)).toHaveLength(0);
  });

  test("list the fusions using a Persona", () => {
    const fusions = new Fusions([orpheus, apsaras, nekomata, jackFrost]);

    const using = fusions.using(apsaras);

    expect(using).toHaveLength(1);
    expect(using[0].result).toBe(nekomata);
  });

  test("list a special recipe under each of its ingredients", () => {
    const fusions = new Fusions([angel, silky, unicorn, fortuna]);

    const results = fusions.using(silky).map((fusion) => fusion.result);

    expect(results).toContain(fortuna);
  });
});
