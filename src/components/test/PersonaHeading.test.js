import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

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

describe("the compendium view", () => {
  const name = "Compendium view";

  test("is off at first", () => {
    renderHeading(raw.jackFrost);

    expect(screen.getByRole("button", { name, pressed: false })).toBeTruthy();
  });

  test("turns on, and says so by the name", async () => {
    renderHeading(raw.jackFrost);

    await fireEvent.click(screen.getByRole("button", { name }));

    expect(screen.getByRole("button", { name, pressed: true })).toBeTruthy();
    expect(details()).toContain("Compendium");
  });

  test("turns off again", async () => {
    renderHeading(raw.jackFrost);

    const button = screen.getByRole("button", { name });

    await fireEvent.click(button);
    await fireEvent.click(button);

    expect(screen.getByRole("button", { name, pressed: false })).toBeTruthy();
    expect(details()).not.toContain("Compendium");
  });
});
