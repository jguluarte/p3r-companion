import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { ELEMENT } from "@constants";
import { Persona } from "@js/persona/persona.js";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";

afterEach(cleanup);

const pixie = Persona.fromYAML(fixture.pixie);
const nekomata = Persona.fromYAML(fixture.nekomata);
const jackFrost = Persona.fromYAML(fixture.jackFrost);

function renderList(personas) {
  const { container } = render(PersonaList, { props: { personas } });

  return container.querySelector("persona-list");
}

function renderEntry(persona) {
  return renderList([persona]).querySelector("persona");
}

function columnsOf(element) {
  return [...element.children].map((column) => column.localName);
}

describe("the Persona list", () => {
  test("has an entry for each Persona", () => {
    const list = renderList([pixie, nekomata, jackFrost]);

    expect(list.querySelectorAll("persona")).toHaveLength(3);
  });

  test("heads each column an entry shows", () => {
    const list = renderList([pixie]);

    const header = list.querySelector("header");
    const entry = list.querySelector("persona");

    expect(columnsOf(header)).toEqual(["heading", "level", "affinities"]);
    expect(columnsOf(entry)).toEqual(columnsOf(header));
  });
});

describe("a Persona's entry", () => {
  test("shows its Arcana, name and level", () => {
    const entry = renderEntry(pixie);

    expect(entry.querySelector("arcana").textContent).toBe("Lovers");
    expect(entry.querySelector("name").textContent).toBe("Pixie");
    expect(entry.querySelector("level").textContent).toBe("2");
  });

  test("takes its Arcana's colour", () => {
    const entry = renderEntry(pixie);
    const color = entry.style.getPropertyValue("--arcana-color");

    expect(color).toBe(pixie.arcana.color);
  });

  test("tags a DLC Persona", () => {
    const entry = renderEntry(Persona.fromYAML(fixture.arsene));

    expect(entry.querySelector("tag").textContent).toBe("DLC");
  });

  test("tags a special Persona", () => {
    const entry = renderEntry(Persona.fromYAML(fixture.blackFrost));

    expect(entry.querySelector("tag").textContent).toBe("Special");
  });

  test("tags nothing for a normal fusion", () => {
    const entry = renderEntry(jackFrost);

    expect(entry.querySelector("tag")).toBeNull();
  });
});

describe("a Persona's affinities", () => {
  test("name its affinity to each element", () => {
    renderList([pixie]);
    const elements = Object.values(ELEMENT);

    expect(screen.getAllByRole("img")).toHaveLength(elements.length);
    expect(screen.getByRole("img", { name: "Ice: Weak" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Elec: Resist" })).toBeTruthy();
  });

  test("name an element it's normal to", () => {
    renderList([pixie]);

    expect(screen.getByRole("img", { name: "Slash: normal" })).toBeTruthy();
  });
});
