import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import { PairFusion, RecipeFusion } from "@js/fusion/fusion.js";
import * as raw from "@js/persona/test/personas.js";

import HowToMakeIt from "@components/HowToMakeIt.svelte";

afterEach(cleanup);

const orpheus = Persona.fromYAML(raw.orpheus);
const slime = Persona.fromYAML(raw.slime);
const jackFrost = Persona.fromYAML(raw.jackFrost);
const apsaras = Persona.fromYAML(raw.apsaras);
const unicorn = Persona.fromYAML(raw.unicorn);
const highPixie = Persona.fromYAML(raw.highPixie);
const pixie = Persona.fromYAML(raw.pixie);
const silky = Persona.fromYAML(raw.silky);
const tamLin = Persona.fromYAML(raw.tamLin);
const angel = Persona.fromYAML(raw.angel);
const fortuna = Persona.fromYAML(raw.fortuna);

function renderList(fusions) {
  render(HowToMakeIt, { props: { fusions } });

  return screen.getAllByRole("listitem");
}

const linkNames = (row) =>
  within(row)
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("how to make a Persona", () => {
  test("lists each pair, lowest levels first", () => {
    const rows = renderList([
      new PairFusion([apsaras, tamLin], jackFrost),
      new PairFusion([slime, apsaras], jackFrost),
      new PairFusion([unicorn, pixie], jackFrost),
      new PairFusion([orpheus, unicorn], jackFrost),
    ]);

    expect(rows.map(linkNames)).toEqual([
      ["Orpheus", "Unicorn"],
      ["Unicorn", "Pixie"],
      ["Slime", "Apsaras"],
      ["Apsaras", "Tam Lin"],
    ]);
  });

  test("ends each row with the level its pair needs", () => {
    const [row] = renderList([new PairFusion([slime, apsaras], jackFrost)]);

    expect(row.textContent).toContain("Lv 12");
  });

  test("counts the pairs in its heading", () => {
    renderList([
      new PairFusion([slime, apsaras], jackFrost),
      new PairFusion([orpheus, unicorn], jackFrost),
    ]);

    expect(screen.getByRole("heading").textContent).toBe("How to make it 2");
  });

  test("links each name to its Persona's page", () => {
    renderList([new PairFusion([slime, apsaras], jackFrost)]);

    const link = screen.getByRole("link", { name: "Apsaras" });

    expect(link.getAttribute("href")).toBe("#/personas/apsaras");
  });

  test("shows a special recipe and says it's special", () => {
    const recipe = new RecipeFusion([angel, silky, unicorn], fortuna);

    const [row] = renderList([recipe]);

    expect(linkNames(row)).toEqual(["Angel", "Silky", "Unicorn"]);
    expect(row.textContent).toContain("Special");
  });

  test("marks a pair whose result the sources disagree on", () => {
    renderList([new PairFusion([apsaras, highPixie], unicorn)]);

    expect(screen.getByRole("img", { name: "Sources disagree" })).toBeTruthy();
  });
});
