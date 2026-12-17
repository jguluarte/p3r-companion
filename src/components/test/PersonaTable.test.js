import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import * as raw from "@js/persona/test/early_game.js";

import PersonaTable from "@components/PersonaTable.svelte";

afterEach(cleanup);

const pixie = Persona.fromYAML(raw.pixie);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);

function renderTable(personas) {
  render(PersonaTable, { props: { personas } });
}

describe("the Persona table", () => {
  test("has a row for each Persona", () => {
    renderTable([pixie, nekomata, jackFrost]);

    const [header, ...personaRows] = screen.getAllByRole("row");

    expect(personaRows).toHaveLength(3);
  });
});

describe("a Persona's row", () => {
  test("shows its Arcana, name and level", () => {
    renderTable([pixie]);

    expect(screen.getByRole("cell", { name: "Lovers Pixie" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "2" })).toBeTruthy();
  });

  test("tags a DLC Persona", () => {
    renderTable([Persona.fromYAML(raw.arsene)]);

    expect(screen.getByRole("cell", { name: "Fool Arsene DLC" })).toBeTruthy();
  });

  test("tags a special Persona", () => {
    renderTable([Persona.fromYAML(raw.blackFrost)]);

    const name = "Fool Black Frost Special";

    expect(screen.getByRole("cell", { name })).toBeTruthy();
  });
});

describe("a Persona's affinities", () => {
  test("name its affinity to each element", () => {
    renderTable([pixie]);

    expect(screen.getAllByRole("img")).toHaveLength(10);
    expect(screen.getByRole("img", { name: "Ice: Weak" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Elec: Resist" })).toBeTruthy();
  });

  test("name an element it's normal to", () => {
    renderTable([pixie]);

    expect(screen.getByRole("img", { name: "Slash: normal" })).toBeTruthy();
  });
});
