import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import { gameContext } from "@components/test/game-context.js";
import PersonaChecklist from "@components/schedule/PersonaChecklist.svelte";

afterEach(cleanup);

function renderChecklist(yaml) {
  const schedule = scheduleFromYAML(yaml);
  const game = new Game(new Timeline([schedule]));

  render(PersonaChecklist, { props: { schedule }, context: gameContext(game) });
}

const checkbox = (name) => screen.getByRole("checkbox", { name });

describe("a Persona checklist's entry", () => {
  test("has its own checkbox, then one for each Persona", () => {
    renderChecklist(raw.haveThese);

    const checkboxes = [
      "persona Have these Personas (cards or fusion)",
      "Ara Mitama Lv 6",
      "Omoikane Lv 7",
      "Pixie Lv 2",
      "Forneus Lv 7",
    ].map(checkbox);

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });
});

describe("a Persona checklist's checkboxes", () => {
  test("check off the entry with its last Persona", async () => {
    renderChecklist(raw.fuseThese);

    const entry = checkbox("fuse Fuse these Personas");
    const jackFrost = checkbox("Jack Frost Lv 8");
    const omoikane = checkbox("Omoikane Lv 7");

    await fireEvent.click(jackFrost);
    await fireEvent.click(omoikane);

    expect(entry.checked).toBe(true);
  });

  test("check off every Persona with the entry", async () => {
    renderChecklist(raw.fuseThese);

    const entry = checkbox("fuse Fuse these Personas");
    const jackFrost = checkbox("Jack Frost Lv 8");
    const omoikane = checkbox("Omoikane Lv 7");

    await fireEvent.click(entry);

    expect(jackFrost.checked).toBe(true);
    expect(omoikane.checked).toBe(true);
  });
});
