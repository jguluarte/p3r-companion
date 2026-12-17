import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import * as raw from "@js/persona/test/personas.js";

import PersonaHeading from "@components/PersonaHeading.svelte";

afterEach(cleanup);

function renderHeading(persona) {
  render(PersonaHeading, { props: { persona: Persona.fromYAML(persona) } });
}

const details = () => screen.getByRole("paragraph").textContent.trim();

describe("a Persona's heading", () => {
  test("names the Persona as the page's heading", () => {
    renderHeading(raw.jackFrost);

    const heading = screen.getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("Jack Frost");
  });

  test("gives its Arcana and level", () => {
    renderHeading(raw.jackFrost);

    expect(details()).toBe("Magician Lv 8");
  });

  test("tags a special Persona", () => {
    renderHeading(raw.blackFrost);

    expect(details()).toBe("Fool Lv 37 Special");
  });

  test("tags a DLC Persona", () => {
    renderHeading(raw.arsene);

    expect(details()).toBe("Fool Lv 23 DLC");
  });

  test("names its heart item", () => {
    renderHeading(raw.jackFrost);

    expect(screen.getByRole("term").textContent).toBe("Heart item");
    expect(screen.getByRole("definition").textContent).toBe("Frost Cap");
  });

  test("has no heart item where the data has none", () => {
    renderHeading(raw.pixie);

    expect(screen.queryByRole("term")).toBeNull();
  });
});
