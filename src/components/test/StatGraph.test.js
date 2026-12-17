import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Persona } from "@js/persona/persona.js";
import * as raw from "@js/persona/test/personas.js";

import StatGraph from "@components/StatGraph.svelte";

afterEach(cleanup);

function renderGraph(persona) {
  render(StatGraph, { props: { persona: Persona.fromYAML(persona) } });
}

const textOf = (element) => element.textContent;
const shareOf = (bar) => bar.style.getPropertyValue("--share");

describe("a Persona's stat graph", () => {
  test("names each stat, with its value", () => {
    renderGraph(raw.jackFrost);

    const stats = screen.getAllByRole("term").map(textOf);
    const values = screen.getAllByRole("definition").map(textOf);

    expect(stats).toEqual(["St", "Ma", "En", "Ag", "Lu"]);
    expect(values).toEqual(["5", "9", "8", "6", "4"]);
  });

  test("fills a whole bar at its highest stat rounded up to ten", () => {
    renderGraph(raw.blackFrost);

    const [strength, magic] = screen.getAllByRole("definition");

    expect(shareOf(strength)).toBe("0.55");
    expect(shareOf(magic)).toBe("0.85");
  });
});
