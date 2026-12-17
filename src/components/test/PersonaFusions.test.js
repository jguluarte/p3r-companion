import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import { Fusions } from "@js/fusion/fusions.js";
import * as raw from "@js/persona/test/personas.js";

import PersonaFusions from "@components/PersonaFusions.svelte";

afterEach(cleanup);

const orpheus = Persona.fromYAML(raw.orpheus);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);
const apsaras = Persona.fromYAML(raw.apsaras);
const unicorn = Persona.fromYAML(raw.unicorn);
const highPixie = Persona.fromYAML(raw.highPixie);

function renderFusions(persona, personas) {
  const fusions = new Fusions(personas);

  render(PersonaFusions, { props: { persona, fusions } });
}

describe("a Persona's fusions", () => {
  test("are a region of the page named Fusions", () => {
    renderFusions(nekomata, [orpheus, apsaras, nekomata, jackFrost]);

    expect(screen.getByRole("region", { name: "Fusions" })).toBeTruthy();
  });

  test("show how to make it first, with each list's count", () => {
    renderFusions(orpheus, [orpheus, apsaras, nekomata, jackFrost]);

    const making = { name: "How to make it 0", pressed: true };
    const using = { name: "What it can become 1", pressed: false };

    expect(screen.getByRole("button", making)).toBeTruthy();
    expect(screen.getByRole("button", using)).toBeTruthy();
  });

  test("show what it can become once that button is pressed", async () => {
    renderFusions(orpheus, [orpheus, apsaras, nekomata, jackFrost]);

    const making = { name: "How to make it 0", pressed: false };
    const using = { name: "What it can become 1", pressed: true };

    await fireEvent.click(screen.getByRole("button", { name: using.name }));

    expect(screen.getByRole("button", making)).toBeTruthy();
    expect(screen.getByRole("button", using)).toBeTruthy();
  });

  test("explain the mark on a result the sources disagree on", () => {
    renderFusions(unicorn, [apsaras, unicorn, highPixie]);

    const note = screen.getByRole("paragraph");

    expect(note.textContent).toBe(
      "? Sources disagree on this result. Check it in game.",
    );
  });

  test("explain nothing when the sources agree on every result", () => {
    renderFusions(nekomata, [orpheus, apsaras, nekomata, jackFrost]);

    expect(screen.queryByRole("paragraph")).toBeNull();
  });
});
