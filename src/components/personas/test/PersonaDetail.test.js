import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { STAT } from "@constants";
import { Persona } from "@js/persona/persona.js";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaDetail from "@components/personas/PersonaDetail.svelte";

afterEach(cleanup);

const jackFrost = Persona.fromYAML(fixture.jackFrost);
const blackFrost = Persona.fromYAML(fixture.blackFrost);

function renderDetail(persona) {
  const { container } = render(PersonaDetail, { props: { persona } });

  return container.querySelector("persona");
}

function statLabel(persona, stat) {
  return `${stat.name}: ${persona.stats.get(stat)}`;
}

describe("a Persona's detail", () => {
  test("is headed by the Persona's name", () => {
    const header = renderDetail(jackFrost).querySelector("header");

    expect(within(header).getByText(fixture.jackFrost.name)).toBeTruthy();
  });

  test("is headed by the Persona's Arcana", () => {
    const header = renderDetail(jackFrost).querySelector("header");

    expect(within(header).getByText(fixture.jackFrost.arcana)).toBeTruthy();
  });

  test("is headed by the Persona's level", () => {
    const header = renderDetail(jackFrost).querySelector("header");

    expect(within(header).getByText(fixture.jackFrost.level)).toBeTruthy();
  });

  test("carries the Persona's Arcana for the stylesheet to colour", () => {
    const detail = renderDetail(jackFrost);

    expect(detail.dataset.arcana).toBe(fixture.jackFrost.arcana);
  });
});

describe("a Persona's stats", () => {
  test("name a stat with its value", () => {
    renderDetail(jackFrost);

    const label = statLabel(jackFrost, STAT.MAGIC);

    expect(screen.getByRole("img", { name: label })).toBeTruthy();
  });

  test("show a stat's acronym", () => {
    renderDetail(jackFrost);

    const label = statLabel(jackFrost, STAT.MAGIC);
    const magic = screen.getByRole("img", { name: label });

    expect(within(magic).getByText(STAT.MAGIC.acronym)).toBeTruthy();
  });

  test("show a stat's value", () => {
    renderDetail(jackFrost);

    const value = jackFrost.stats.get(STAT.MAGIC);
    const label = statLabel(jackFrost, STAT.MAGIC);
    const magic = screen.getByRole("img", { name: label });

    expect(within(magic).getByText(value)).toBeTruthy();
  });

  test("light a bar for its share of the highest rounded up to ten", () => {
    renderDetail(blackFrost);

    const label = statLabel(blackFrost, STAT.LUCK);
    const luck = screen.getByRole("img", { name: label });

    expect(luck.querySelectorAll("segment")).toHaveLength(10);
    expect(luck.querySelectorAll("segment.lit")).toHaveLength(5);
  });

  test("light a segment the stat reaches only part of", () => {
    renderDetail(blackFrost);

    const label = statLabel(blackFrost, STAT.AGILITY);
    const agility = screen.getByRole("img", { name: label });

    expect(agility.querySelectorAll("segment.lit")).toHaveLength(7);
  });

  test("mark the highest", () => {
    renderDetail(jackFrost);

    const label = statLabel(jackFrost, STAT.MAGIC);
    const magic = screen.getByRole("img", { name: label });

    expect(magic.classList.contains("highest")).toBe(true);
  });

  test("leave a lower stat unmarked", () => {
    renderDetail(jackFrost);

    const label = statLabel(jackFrost, STAT.STRENGTH);
    const strength = screen.getByRole("img", { name: label });

    expect(strength.classList.contains("highest")).toBe(false);
  });
});
