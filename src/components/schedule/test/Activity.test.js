import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import Activity from "@components/schedule/Activity.svelte";
import { gameContext } from "@components/test/game-context.js";

afterEach(cleanup);

function renderActivity(yaml) {
  const schedule = scheduleFromYAML(yaml);
  const game = Game.newGame(new Timeline([schedule]));

  render(Activity, { props: { schedule }, context: gameContext(game) });
}

describe("an Activity's entry", () => {
  test("shows its kind, the stat it raises and its words", () => {
    renderActivity(raw.stayAwake);

    const name = "school Academics Stay awake in class";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no kind shows only its words", () => {
    renderActivity(raw.skipWeapons);

    const name = "Skip weapons, save money for the arcade";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a stat names the stat once, and the rank it reaches", () => {
    renderActivity(raw.wildDuckBurger);

    const name = "Courage Wild Duck Burger → Courage 2";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(raw.storyBattle);

    const name = "Story tartarus Story battle";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});

describe("an entry's checkbox", () => {
  const stayAwake = scheduleFromYAML(raw.stayAwake);

  test("checks the entry off", async () => {
    const game = Game.newGame(new Timeline([stayAwake]));

    render(Activity, {
      props: { schedule: stayAwake },
      context: gameContext(game),
    });
    await fireEvent.click(screen.getByRole("checkbox"));

    expect(game.isCheckedOff(stayAwake)).toBe(true);
  });

  test("unchecks an entry checked off", async () => {
    const game = Game.newGame(new Timeline([stayAwake]));

    game.checkOff(stayAwake);
    render(Activity, {
      props: { schedule: stayAwake },
      context: gameContext(game),
    });
    await fireEvent.click(screen.getByRole("checkbox"));

    expect(game.isCheckedOff(stayAwake)).toBe(false);
  });
});
