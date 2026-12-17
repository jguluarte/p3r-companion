import { flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import GameState from "@components/GameState.svelte";

afterEach(cleanup);

const timeline = Timeline.fromYAML([raw.evening, raw.afternoon]);
const [karaoke, stayAwake] = timeline.schedules;

function renderGameState(game) {
  render(GameState, { props: { game, onclick() {} } });

  return screen.getByRole("button", { name: "Go to your timeline" });
}

describe("the game state button", () => {
  test("shows the date and time of day he's at", () => {
    const button = renderGameState(Game.newGame(timeline));

    expect(button.textContent).toBe("4/18 ~ Evening");
  });

  test("follows him as he checks entries off", () => {
    const game = Game.newGame(timeline);
    const button = renderGameState(game);

    game.checkOff(karaoke);
    flushSync();

    expect(button.textContent).toBe("4/21 ~ Afternoon");
  });

  test("says all are done once everything is checked off", () => {
    const game = Game.newGame(timeline);
    const button = renderGameState(game);

    game.checkOff(karaoke);
    game.checkOff(stayAwake);
    flushSync();

    expect(button.textContent).toBe("All 2 done");
  });
});
