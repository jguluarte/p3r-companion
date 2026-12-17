import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import { gameContext } from "@components/test/game-context.js";

import SchedulePage from "../+page.svelte";

afterEach(cleanup);

const timeline = Timeline.fromYAML([raw.evening, raw.afternoon]);
const [karaoke, stayAwake] = timeline.schedules;

function renderSchedule(game) {
  render(SchedulePage, { context: gameContext(game) });
}

describe("a day with nothing but entries behind him", () => {
  test("is hidden", () => {
    const game = Game.newGame(timeline);

    game.checkOff(karaoke);
    renderSchedule(game);

    const name = "4/18 Sat";

    expect(screen.queryByRole("heading", { name })).toBeNull();
  });

  test("shows again from the top of the Schedule", async () => {
    const game = Game.newGame(timeline);

    game.checkOff(karaoke);
    renderSchedule(game);

    const showDone = screen.getByRole("button", { name: "Show done: 1 day" });

    await fireEvent.click(showDone);

    expect(screen.getByRole("heading", { name: "4/18 Sat" })).toBeTruthy();
  });
});

describe("the first day shown below a hidden day", () => {
  test("counts its free days from the hidden day", () => {
    const game = Game.newGame(timeline);

    game.checkOff(karaoke);
    renderSchedule(game);

    expect(screen.getByText("Free before: 4/19, 4/20")).toBeTruthy();
  });
});

describe("a month with every day hidden", () => {
  test("is hidden", () => {
    const game = Game.newGame(timeline);

    [karaoke, stayAwake].forEach(game.checkOff);
    renderSchedule(game);

    const name = "April 2009";

    expect(screen.queryByRole("heading", { name })).toBeNull();
  });
});
