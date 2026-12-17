import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import { PairFusion, RecipeFusion } from "@js/fusion/fusion.js";
import * as raw from "@js/persona/test/personas.js";

import WhatItCanBecome from "@components/WhatItCanBecome.svelte";

afterEach(cleanup);

const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);
const jackOLantern = Persona.fromYAML(raw.jackOLantern);
const apsaras = Persona.fromYAML(raw.apsaras);
const unicorn = Persona.fromYAML(raw.unicorn);
const highPixie = Persona.fromYAML(raw.highPixie);
const silky = Persona.fromYAML(raw.silky);
const tamLin = Persona.fromYAML(raw.tamLin);
const angel = Persona.fromYAML(raw.angel);
const fortuna = Persona.fromYAML(raw.fortuna);

function renderList(persona, fusions) {
  render(WhatItCanBecome, { props: { persona, fusions } });

  return screen.getAllByRole("listitem");
}

const linkNames = (row) =>
  within(row)
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("what a Persona can become", () => {
  test("lists each partner and its result, lowest result first", () => {
    const rows = renderList(jackFrost, [
      new PairFusion([fortuna, jackFrost], tamLin),
      new PairFusion([jackFrost, jackOLantern], nekomata),
    ]);

    expect(rows.map(linkNames)).toEqual([
      ["Jack-o'-Lantern", "Nekomata"],
      ["Fortuna", "Tam Lin"],
    ]);
  });

  test("ends each row with the result's level", () => {
    const [row] = renderList(jackFrost, [
      new PairFusion([fortuna, jackFrost], tamLin),
    ]);

    expect(row.textContent).toContain("Lv 13");
  });

  test("counts the results in its heading", () => {
    renderList(jackFrost, [new PairFusion([fortuna, jackFrost], tamLin)]);

    const heading = screen.getByRole("heading");

    expect(heading.textContent).toBe("What it can become 1");
  });

  test("shows a recipe's other ingredients, and says it's special", () => {
    const [row] = renderList(silky, [
      new RecipeFusion([angel, silky, unicorn], fortuna),
    ]);

    expect(linkNames(row)).toEqual(["Angel", "Unicorn", "Fortuna"]);
    expect(row.textContent).toContain("Special");
  });

  test("marks a result the sources disagree on", () => {
    renderList(apsaras, [new PairFusion([apsaras, highPixie], unicorn)]);

    expect(screen.getByRole("img", { name: "Sources disagree" })).toBeTruthy();
  });
});
