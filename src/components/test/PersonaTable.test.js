import { flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { arcanaNamed } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";
import { PersonaFilter } from "@js/persona/filter.svelte.js";
import * as raw from "@js/persona/test/personas.js";

import PersonaTable from "@components/PersonaTable.svelte";

afterEach(cleanup);

const pixie = Persona.fromYAML(raw.pixie);
const nekomata = Persona.fromYAML(raw.nekomata);
const jackFrost = Persona.fromYAML(raw.jackFrost);

function renderTable(personas, filter = new PersonaFilter()) {
  render(PersonaTable, { props: { personas, filter } });
}

describe("the Persona table", () => {
  test("has a row for each Persona the filter shows", () => {
    const filter = new PersonaFilter();

    filter.arcana = arcanaNamed("Magician");
    renderTable([pixie, nekomata, jackFrost], filter);

    const [header, ...personaRows] = screen.getAllByRole("row");
    const pixieCell = { name: "Lovers Pixie" };

    expect(personaRows).toHaveLength(2);
    expect(screen.queryByRole("cell", pixieCell)).toBeNull();
  });

  test("follows the filter as it changes", () => {
    const filter = new PersonaFilter();

    renderTable([pixie, nekomata, jackFrost], filter);
    filter.search = "frost";
    flushSync();

    const [header, ...personaRows] = screen.getAllByRole("row");
    const jackFrostCell = { name: "Magician Jack Frost" };

    expect(personaRows).toHaveLength(1);
    expect(screen.getByRole("cell", jackFrostCell)).toBeTruthy();
  });

  test("says when nothing matches", () => {
    const filter = new PersonaFilter();

    filter.search = "Joker";
    renderTable([pixie], filter);

    expect(screen.getByRole("cell", { name: "Nothing matches." })).toBeTruthy();
  });
});

describe("a Persona's row", () => {
  test("shows its Arcana, name and level", () => {
    renderTable([pixie]);

    expect(screen.getByRole("cell", { name: "Lovers Pixie" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "2" })).toBeTruthy();
  });

  test("links its name to its page", () => {
    renderTable([pixie]);

    const link = screen.getByRole("link", { name: "Pixie" });

    expect(link.getAttribute("href")).toBe("#/personas/pixie");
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

  test("names a skill the search found, and when it's learned", () => {
    const filter = new PersonaFilter();

    filter.search = "zio";
    renderTable([pixie], filter);

    const name = "Lovers Pixie Zio at Lv 4";

    expect(screen.getByRole("cell", { name })).toBeTruthy();
  });

  test("names a skill it knows from the start", () => {
    const filter = new PersonaFilter();

    filter.search = "dia";
    renderTable([pixie], filter);

    const name = "Lovers Pixie Dia from the start";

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
