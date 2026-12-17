import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import { loadArcanaChart, mixArcana } from "@js/fusion/arcana_chart.js";

const fool = arcanaNamed("Fool");
const magician = arcanaNamed("Magician");
const priestess = arcanaNamed("Priestess");

describe("the Arcana chart", () => {
  test("gives the Arcana two Arcana make", () => {
    expect(mixArcana(fool, priestess)).toBe(magician);
  });

  test("gives an Arcana with itself the same Arcana", () => {
    expect(mixArcana(magician, magician)).toBe(magician);
  });

  test("gives Death and Aeon nothing", () => {
    const death = arcanaNamed("Death");
    const aeon = arcanaNamed("Aeon");

    expect(mixArcana(death, aeon)).toBeNull();
  });
});

describe("loading the Arcana chart", () => {
  test("throws on an Arcana the game doesn't have", () => {
    const chart = { Fool: { Fool: "Joker" } };

    expect(() => loadArcanaChart(chart)).toThrow(UnknownArcana);
  });

  test("throws without every pair of Arcana", () => {
    const chart = { Fool: { Fool: "Fool" } };

    expect(() => loadArcanaChart(chart)).toThrow(ZodError);
  });
});
