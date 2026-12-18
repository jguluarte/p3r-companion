import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { pixie } from "@js/persona/test/fixtures.js";
import { PersonaGoal } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import PersonaGoalEntry from "@components/schedule/PersonaGoal.svelte";

afterEach(cleanup);

function renderGoal() {
  const { haveThesePersonas, game } = fixture;
  const schedule = PersonaGoal.fromYAML(haveThesePersonas, game);

  render(PersonaGoalEntry, { props: { schedule } });
}

describe("a Persona goal's entry", () => {
  test("shows its words, then a check-off for each Persona", () => {
    renderGoal();

    const { text, personas, fuse } = fixture.haveThesePersonas;
    const checkboxes = [text, ...personas, ...fuse].map((name) =>
      screen.getByRole("checkbox", { name }),
    );

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });

  test("heads the Personas to fuse", () => {
    renderGoal();

    expect(screen.getAllByText("Fuse:")).toHaveLength(1);
  });

  test("carries each Persona's Arcana for the stylesheet to colour", () => {
    renderGoal();

    const checkbox = screen.getByRole("checkbox", { name: pixie.name });
    const checkOff = checkbox.closest("label");

    expect(checkOff.dataset.arcana).toBe(pixie.arcana.name);
  });
});
