import { describe, expect, test } from "vitest";

import { Persona } from "@js/persona/persona.js";
import {
  PairFusion,
  RecipeFusion,
  fuse,
  fuseRecipe,
} from "@js/fusion/fusion.js";

import * as raw from "@js/persona/test/personas.js";

const orpheus = Persona.fromYAML(raw.orpheus);
const slime = Persona.fromYAML(raw.slime);

const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);
const jackOLantern = Persona.fromYAML(raw.jackOLantern);

const apsaras = Persona.fromYAML(raw.apsaras);
const unicorn = Persona.fromYAML(raw.unicorn);
const highPixie = Persona.fromYAML(raw.highPixie);

const pixie = Persona.fromYAML(raw.pixie);
const silky = Persona.fromYAML(raw.silky);
const tamLin = Persona.fromYAML(raw.tamLin);
const angel = Persona.fromYAML(raw.angel);
const nigiMitama = Persona.fromYAML(raw.nigiMitama);

const fortuna = Persona.fromYAML(raw.fortuna);
const sandman = Persona.fromYAML(raw.sandman);

const magicians = [nekomata, jackFrost, jackOLantern];

describe("two Personas of different Arcana", () => {
  test("make the chart's Arcana, its lowest at or above the target", () => {
    const personas = [orpheus, apsaras, pixie, ...magicians];

    const fusion = fuse(orpheus, apsaras, personas);

    expect(fusion.result).toBe(nekomata);
  });

  test("target one level above their average level", () => {
    const personas = [unicorn, silky, ...magicians];

    const fusion = fuse(unicorn, silky, personas);

    expect(fusion.result).toBe(jackOLantern);
  });

  test("round their average level down", () => {
    const personas = [apsaras, tamLin, ...magicians];

    const fusion = fuse(apsaras, tamLin, personas);

    expect(fusion.result).toBe(jackFrost);
  });

  test("make the highest of the Arcana when none reaches the target", () => {
    const personas = [slime, unicorn, nekomata, jackFrost];

    const fusion = fuse(slime, unicorn, personas);

    expect(fusion.result).toBe(jackFrost);
  });

  test("never make a special Persona", () => {
    const personas = [apsaras, nigiMitama, fortuna, sandman];

    const fusion = fuse(apsaras, nigiMitama, personas);

    expect(fusion.result).toBe(sandman);
  });
});

describe("two Personas of the same Arcana", () => {
  test("make the highest of it at or under the target", () => {
    const fusion = fuse(nekomata, jackOLantern, magicians);

    expect(fusion.result).toBe(jackFrost);
  });

  test("never make one of the two", () => {
    const fusion = fuse(jackFrost, jackOLantern, magicians);

    expect(fusion.result).toBe(nekomata);
  });

  test("make nothing when none is at or under the target", () => {
    expect(fuse(nekomata, jackFrost, magicians)).toBeNull();
  });
});

describe("a special recipe", () => {
  test("makes its Persona from every ingredient", () => {
    const personas = [angel, silky, unicorn, fortuna];

    const fusion = fuseRecipe(fortuna, personas);

    expect(fusion.ingredients).toEqual([angel, silky, unicorn]);
    expect(fusion.result).toBe(fortuna);
  });

  test("makes nothing when an ingredient isn't among the Personas", () => {
    expect(fuseRecipe(fortuna, [angel, silky, fortuna])).toBeNull();
  });

  test("is made of exactly its ingredients", () => {
    const fusion = new RecipeFusion([angel, silky, unicorn], fortuna);

    expect(fusion.isMadeOf([unicorn, angel, silky])).toBe(true);
    expect(fusion.isMadeOf([angel, silky])).toBe(false);
  });
});

describe("a fusion", () => {
  test("needs the level of its highest ingredient", () => {
    const fusion = new PairFusion([orpheus, apsaras], nekomata);

    expect(fusion.levelNeeded).toBe(2);
  });

  test("adds up its ingredients' levels", () => {
    const fusion = new PairFusion([orpheus, apsaras], nekomata);

    expect(fusion.totalLevel).toBe(3);
  });

  test("names the partners of one ingredient", () => {
    const fusion = new RecipeFusion([angel, silky, unicorn], fortuna);

    expect(fusion.partnersOf(silky)).toEqual([angel, unicorn]);
  });
});

describe("where sources disagree", () => {
  test("on a same-Arcana result at or above the average level", () => {
    const fusion = new PairFusion([apsaras, highPixie], unicorn);

    expect(fusion.sourcesDisagree).toBe(true);
  });

  test("not on a same-Arcana result below it", () => {
    const fusion = new PairFusion([nekomata, jackOLantern], jackFrost);

    expect(fusion.sourcesDisagree).toBe(false);
  });

  test("on a result that falls short of the target", () => {
    const fusion = new PairFusion([slime, unicorn], jackFrost);

    expect(fusion.sourcesDisagree).toBe(true);
  });

  test("not on a result that reaches the target", () => {
    const fusion = new PairFusion([orpheus, apsaras], nekomata);

    expect(fusion.sourcesDisagree).toBe(false);
  });

  test("not on a special recipe", () => {
    const fusion = new RecipeFusion([angel, silky, unicorn], fortuna);

    expect(fusion.sourcesDisagree).toBe(false);
  });
});
