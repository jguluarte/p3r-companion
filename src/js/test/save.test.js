import { afterEach, describe, expect, test } from "vitest";

import { Save } from "@js/save.js";
import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";

import * as raw from "@js/schedule/test/april.js";

const storyBattle = scheduleFromYAML(raw.storyBattle);
const stayAwake = scheduleFromYAML(raw.stayAwake);
const haveThese = scheduleFromYAML(raw.haveThese);
const bookworms = scheduleFromYAML(raw.bookworms);

const timeline = new Timeline([storyBattle, stayAwake, haveThese]);
const [araMitama] = haveThese.personas;

const KEY = "p3r-100-v1";

const oldPageSaves = (save) => localStorage.setItem(KEY, JSON.stringify(save));

afterEach(() => localStorage.clear());

describe("a save the old page made", () => {
  test("opens with what it has checked off", () => {
    oldPageSaves({ done: ["4-21-A-0", "4-21-DH-4~0"], t: 1 });

    const game = new Game(timeline, Save.read());

    expect(game.isCheckedOff(stayAwake)).toBe(true);
    expect(game.isPersonaCheckedOff(haveThese, araMitama)).toBe(true);
  });

  test("opens from ids joined by commas, as the oldest saves are", () => {
    oldPageSaves({ done: "4-21-A-0,4-21-DH-4~0", t: 1 });

    const game = new Game(timeline, Save.read());

    expect(game.isCheckedOff(stayAwake)).toBe(true);
    expect(game.isPersonaCheckedOff(haveThese, araMitama)).toBe(true);
  });
});

describe("with no save", () => {
  test("there is nothing to open", () => {
    expect(Save.read()).toBeUndefined();
  });
});

describe("with a save that can't be read", () => {
  test("there is nothing to open", () => {
    localStorage.setItem(KEY, "not a save");

    expect(Save.read()).toBeUndefined();
  });
});

describe("opening the game", () => {
  test("with no save writes nothing", () => {
    Game.newGame(timeline);

    expect(localStorage.getItem(KEY)).toBeNull();
  });

  test("with a save leaves it as it was", () => {
    const save = { done: ["4-21-A-0"], t: 1 };

    oldPageSaves(save);
    new Game(timeline, Save.read());

    expect(localStorage.getItem(KEY)).toBe(JSON.stringify(save));
  });
});

describe("the game's save", () => {
  test("has a Persona checked off by its own id", () => {
    const game = Game.newGame(timeline);

    game.checkOffPersona(haveThese, araMitama);

    expect(Save.read()).toContain("4-21-DH-4~0");
  });

  test("drops an entry unchecked", () => {
    const game = new Game(timeline, [stayAwake.id]);

    game.uncheck(stayAwake);

    expect(Save.read()).toEqual(new Set());
  });

  test("drops a Persona unchecked", () => {
    const game = new Game(timeline, [haveThese.idOf(araMitama)]);

    game.uncheckPersona(haveThese, araMitama);

    expect(Save.read()).toEqual(new Set());
  });

  test("keeps the ids its Timeline doesn't have", () => {
    const game = new Game(timeline, [bookworms.id]);

    game.checkOff(stayAwake);

    expect(Save.read()).toEqual(new Set([bookworms.id, stayAwake.id]));
  });
});

describe("a save made here", () => {
  test("is written in the shape the old page reads", () => {
    Save.write(["4-21-A-0"]);

    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({
      done: ["4-21-A-0"],
      t: expect.any(Number),
    });
  });
});
