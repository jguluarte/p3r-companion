import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import { gameContext } from "@components/test/game-context.js";
import PersonaChecklist from "@components/schedule/PersonaChecklist.svelte";

beforeEach(() => vi.useFakeTimers());

afterEach(cleanup);
afterEach(() => vi.useRealTimers());

function renderChecklist(yaml) {
  const schedule = scheduleFromYAML(yaml);
  const game = Game.newGame(new Timeline([schedule]));

  render(PersonaChecklist, { props: { schedule }, context: gameContext(game) });
}

const checkbox = (name) => screen.getByRole("checkbox", { name });
const showDone = (name) => screen.getByRole("button", { name });

async function endHold() {
  vi.runAllTimers();
  await tick();
}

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
});

describe("a Persona checklist checked off", () => {
  test("folds its Personas into its line", async () => {
    renderChecklist(raw.fuseThese);

    const entry = checkbox("fuse Fuse these Personas");

    await fireEvent.click(entry);
    await endHold();

    expect(screen.getAllByRole("checkbox")).toEqual([entry]);
  });
});

describe("a Persona checked off", () => {
  test("stays in its row right after", async () => {
    renderChecklist(raw.haveThese);

    await fireEvent.click(checkbox("Pixie Lv 2"));

    expect(checkbox("Pixie Lv 2").checked).toBe(true);
  });

  test("folds into its row once the hold is up", async () => {
    renderChecklist(raw.haveThese);

    await fireEvent.click(checkbox("Pixie Lv 2"));
    await endHold();

    const name = "Pixie Lv 2";

    expect(screen.queryByRole("checkbox", { name })).toBeNull();
  });

  test("is counted on the row's Show done button", async () => {
    renderChecklist(raw.haveThese);

    await fireEvent.click(checkbox("Pixie Lv 2"));
    await endHold();

    expect(showDone("Show done: 1 Persona")).toBeTruthy();
  });

  test("shows again from the row's Show done button", async () => {
    renderChecklist(raw.haveThese);

    await fireEvent.click(checkbox("Pixie Lv 2"));
    await endHold();
    await fireEvent.click(showDone("Show done: 1 Persona"));

    expect(checkbox("Pixie Lv 2").checked).toBe(true);
  });
});
