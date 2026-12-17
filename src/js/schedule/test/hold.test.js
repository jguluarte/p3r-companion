import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/game.svelte.js";
import { Hold } from "@js/schedule/hold.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";

import * as raw from "./april.js";

const storyBattle = scheduleFromYAML(raw.storyBattle);
const stayAwake = scheduleFromYAML(raw.stayAwake);
const haveThese = scheduleFromYAML(raw.haveThese);

const timeline = new Timeline([storyBattle, stayAwake, haveThese]);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("the Hold on an entry checked off", () => {
  test("checks it off in the game at once", () => {
    const game = Game.newGame(timeline);
    const hold = new Hold(game);

    hold.checkOff(stayAwake);

    expect(game.isCheckedOff(stayAwake)).toBe(true);
  });

  test("keeps it from folding for 2 seconds", () => {
    const hold = new Hold(Game.newGame(timeline));

    hold.checkOff(stayAwake);
    vi.advanceTimersByTime(1999);

    expect(hold.shown.isBehind(stayAwake)).toBe(false);
  });

  test("folds it once its 2 seconds are up", () => {
    const hold = new Hold(Game.newGame(timeline));

    hold.checkOff(stayAwake);
    vi.advanceTimersByTime(2000);

    expect(hold.shown.isBehind(stayAwake)).toBe(true);
  });
});

describe("the Hold on entries checked off in a row", () => {
  test("keeps the first until the last one's 2 seconds are up", () => {
    const hold = new Hold(Game.newGame(timeline));

    hold.checkOff(stayAwake);
    vi.advanceTimersByTime(1000);
    hold.checkOff(haveThese);
    vi.advanceTimersByTime(1999);

    expect(hold.shown.isBehind(stayAwake)).toBe(false);
  });

  test("folds them together then", () => {
    const hold = new Hold(Game.newGame(timeline));

    hold.checkOff(stayAwake);
    vi.advanceTimersByTime(1000);
    hold.checkOff(haveThese);
    vi.advanceTimersByTime(2000);

    expect(hold.shown.isBehind(stayAwake)).toBe(true);
    expect(hold.shown.isBehind(haveThese)).toBe(true);
  });
});

describe("the Hold on a Persona checked off", () => {
  const [araMitama] = haveThese.personas;

  test("checks it off in the game at once", () => {
    const game = Game.newGame(timeline);
    const hold = new Hold(game);

    hold.checkOffPersona(haveThese, araMitama);

    expect(game.isPersonaCheckedOff(haveThese, araMitama)).toBe(true);
  });

  test("keeps it from folding until the hold is up", () => {
    const hold = new Hold(Game.newGame(timeline));

    hold.checkOffPersona(haveThese, araMitama);

    expect(hold.shown.isPersonaCheckedOff(haveThese, araMitama)).toBe(false);
  });
});

describe("a Hold given what runs around its fold", () => {
  test("hands it the fold once the hold is up", () => {
    const aroundFold = vi.fn((fold) => fold());
    const hold = new Hold(Game.newGame(timeline), aroundFold);

    hold.checkOff(stayAwake);
    vi.runAllTimers();

    expect(aroundFold).toHaveBeenCalledOnce();
    expect(hold.shown.isBehind(stayAwake)).toBe(true);
  });
});

describe("what the Hold shows", () => {
  test("is the game itself while nothing is held", () => {
    const game = Game.newGame(timeline);

    expect(new Hold(game).shown).toBe(game);
  });
});
