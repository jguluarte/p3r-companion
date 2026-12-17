import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import * as raw from "@js/persona/test/personas.js";

import AffinityStrip from "@components/AffinityStrip.svelte";

afterEach(cleanup);

function renderStrip(persona) {
  render(AffinityStrip, { props: { persona: Persona.fromYAML(persona) } });
}

const textOf = (element) => element.textContent;

describe("a Persona's affinity strip", () => {
  test("names all ten elements, in the game's order", () => {
    renderStrip(raw.jackFrost);

    expect(screen.getAllByRole("term").map(textOf)).toEqual([
      "Slash",
      "Strike",
      "Pierce",
      "Fire",
      "Ice",
      "Elec",
      "Wind",
      "Light",
      "Dark",
      "Almighty",
    ]);
  });

  test("gives its affinity to each, and a dash where it has none", () => {
    renderStrip(raw.blackFrost);

    expect(screen.getAllByRole("definition").map(textOf)).toEqual([
      "—",
      "—",
      "—",
      "Null",
      "Drain",
      "—",
      "—",
      "Weak",
      "Repel",
      "—",
    ]);
  });
});
