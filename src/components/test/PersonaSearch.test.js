import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { ALL_ARCANA } from "@js/arcana/arcana.js";
import { PersonaFilter } from "@js/persona/filter.svelte.js";

import PersonaSearch from "@components/PersonaSearch.svelte";

afterEach(cleanup);

function renderSearch(filter) {
  render(PersonaSearch, { props: { filter } });
}

describe("the Persona search", () => {
  test("searches for what's typed", async () => {
    const filter = new PersonaFilter();

    renderSearch(filter);

    const name = "Search Personas or skills";
    const box = screen.getByRole("searchbox", { name });

    await fireEvent.input(box, { target: { value: "frost" } });

    expect(filter.search).toBe("frost");
  });

  test("offers All Arcana, then each Arcana", () => {
    renderSearch(new PersonaFilter());

    const options = screen.getAllByRole("option");
    const arcanaNames = ALL_ARCANA.map((arcana) => arcana.name);

    expect(options.map((option) => option.textContent)).toEqual([
      "All Arcana",
      ...arcanaNames,
    ]);
  });
});
