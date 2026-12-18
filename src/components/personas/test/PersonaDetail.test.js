import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { AFFINITY, ELEMENT, STAT } from "@constants";
import { Persona } from "@js/persona/persona.js";
import * as fixture from "@js/persona/test/fixtures.js";

import PersonaDetail from "@components/personas/PersonaDetail.svelte";

afterEach(cleanup);

const pixie = Persona.fromYAML(fixture.pixie);
const jackFrost = Persona.fromYAML(fixture.jackFrost);
const blackFrost = Persona.fromYAML(fixture.blackFrost);

function renderDetail(persona) {
  const { container } = render(PersonaDetail, { props: { persona } });

  return container.querySelector("persona");
}

function statLabel(persona, stat) {
  return `${stat.name}: ${persona.stats.get(stat)}`;
}

function affinityLabel(element, affinity) {
  return `${element.name}: ${affinity.name}`;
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

describe("a Persona's affinities", () => {
  test("name its affinity to each element", () => {
    const persona = renderDetail(jackFrost);
    const affinities = within(persona.querySelector("affinities"));
    const elements = Object.values(ELEMENT);
    const fireWeak = affinityLabel(ELEMENT.FIRE, AFFINITY.WEAK);
    const iceNull = affinityLabel(ELEMENT.ICE, AFFINITY.NULL);

    expect(affinities.getAllByRole("img")).toHaveLength(elements.length);
    expect(affinities.getByRole("img", { name: fireWeak })).toBeTruthy();
    expect(affinities.getByRole("img", { name: iceNull })).toBeTruthy();
  });

  test("show an element's name", () => {
    renderDetail(jackFrost);

    const label = affinityLabel(ELEMENT.FIRE, AFFINITY.WEAK);
    const fire = screen.getByRole("img", { name: label });

    expect(within(fire).getByText(ELEMENT.FIRE.name)).toBeTruthy();
  });

  test("show a weak affinity's name", () => {
    renderDetail(jackFrost);

    const label = affinityLabel(ELEMENT.FIRE, AFFINITY.WEAK);
    const fire = screen.getByRole("img", { name: label });

    expect(within(fire).getByText(AFFINITY.WEAK.name)).toBeTruthy();
  });

  test("show a resist affinity's name", () => {
    renderDetail(pixie);

    const label = affinityLabel(ELEMENT.ELEC, AFFINITY.RESIST);
    const elec = screen.getByRole("img", { name: label });

    expect(within(elec).getByText(AFFINITY.RESIST.name)).toBeTruthy();
  });

  test("show a null affinity's name", () => {
    renderDetail(jackFrost);

    const label = affinityLabel(ELEMENT.ICE, AFFINITY.NULL);
    const ice = screen.getByRole("img", { name: label });

    expect(within(ice).getByText(AFFINITY.NULL.name)).toBeTruthy();
  });

  test("show a repel affinity's name", () => {
    renderDetail(blackFrost);

    const label = affinityLabel(ELEMENT.DARK, AFFINITY.REPEL);
    const dark = screen.getByRole("img", { name: label });

    expect(within(dark).getByText(AFFINITY.REPEL.name)).toBeTruthy();
  });

  test("show a drain affinity's name", () => {
    renderDetail(blackFrost);

    const label = affinityLabel(ELEMENT.ICE, AFFINITY.DRAIN);
    const ice = screen.getByRole("img", { name: label });

    expect(within(ice).getByText(AFFINITY.DRAIN.name)).toBeTruthy();
  });

  test("mark an element the data leaves unsaid as normal", () => {
    renderDetail(jackFrost);

    const label = affinityLabel(ELEMENT.SLASH, AFFINITY.NORMAL);
    const slash = screen.getByRole("img", { name: label });

    expect(slash.dataset.affinity).toBe(AFFINITY.NORMAL.name);
  });

  test("carry their affinity for the stylesheet to mark", () => {
    renderDetail(jackFrost);

    const label = affinityLabel(ELEMENT.ICE, AFFINITY.NULL);
    const ice = screen.getByRole("img", { name: label });

    expect(ice.dataset.affinity).toBe(AFFINITY.NULL.name);
  });
});
