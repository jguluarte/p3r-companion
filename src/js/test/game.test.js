import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";

import * as raw from "@js/schedule/test/april.js";

const storyBattle = scheduleFromYAML(raw.storyBattle);
const stayAwake = scheduleFromYAML(raw.stayAwake);
const haveThese = scheduleFromYAML(raw.haveThese);
const kazushi = scheduleFromYAML(raw.kazushi);
const bookworms = scheduleFromYAML(raw.bookworms);

const timeline = new Timeline([storyBattle, stayAwake, haveThese, kazushi]);

describe("a new game", () => {
  test("has what comes before 4/18 Evening checked off", () => {
    const game = Game.newGame(timeline);

    expect(game.isCheckedOff(storyBattle)).toBe(true);
  });
});

describe("where he is in the game", () => {
  test("is the first entry not checked off", () => {
    const game = Game.newGame(timeline);

    expect(game.date).toEqual(new Date(2009, 3, 21));
    expect(game.timeOfDay).toBe(TIME_OF_DAY.AFTERNOON);
  });

  test("moves on as he checks entries off", () => {
    const game = Game.newGame(timeline);

    game.checkOff(stayAwake);

    expect(game.timeOfDay).toBe(TIME_OF_DAY.DARK_HOUR);
  });

  test("moves back to an entry he unchecks", () => {
    const game = Game.newGame(timeline);

    game.checkOff(stayAwake);
    game.checkOff(haveThese);
    game.uncheck(stayAwake);

    expect(game.timeOfDay).toBe(TIME_OF_DAY.AFTERNOON);
  });

  test("is all done once everything is checked off", () => {
    const game = Game.newGame(timeline);

    [stayAwake, haveThese, kazushi].forEach(game.checkOff);

    expect(game.isAllCheckedOff).toBe(true);
  });
});

describe("the day he's in", () => {
  test("is the day of the first entry not checked off", () => {
    const game = Game.newGame(timeline);
    const [april9, april21, april24] = timeline.days;

    expect(game.isToday(april9)).toBe(false);
    expect(game.isToday(april21)).toBe(true);
    expect(game.isToday(april24)).toBe(false);
  });
});

describe("what's behind him", () => {
  test("is what comes before where he is", () => {
    const game = Game.newGame(timeline);

    expect(game.isBehind(storyBattle)).toBe(true);
  });

  test("isn't where he is", () => {
    const game = Game.newGame(timeline);

    expect(game.isBehind(stayAwake)).toBe(false);
  });

  test("isn't an entry checked off ahead of where he is", () => {
    const game = Game.newGame(timeline);

    game.checkOff(kazushi);

    expect(game.isBehind(kazushi)).toBe(false);
  });

  test("is everything once everything is checked off", () => {
    const game = Game.newGame(timeline);

    [stayAwake, haveThese, kazushi].forEach(game.checkOff);

    expect(game.isBehind(kazushi)).toBe(true);
  });
});

describe("a copy of the game", () => {
  test("has what's checked off", () => {
    const game = Game.newGame(timeline);

    game.checkOff(stayAwake);

    expect(game.copy().isCheckedOff(stayAwake)).toBe(true);
  });

  test("has what he unchecked from a new game", () => {
    const game = Game.newGame(timeline);

    game.uncheck(storyBattle);

    expect(game.copy().isCheckedOff(storyBattle)).toBe(false);
  });

  test("has the Personas checked off", () => {
    const game = Game.newGame(timeline);
    const [araMitama] = haveThese.personas;

    game.checkOffPersona(haveThese, araMitama);

    expect(game.copy().isPersonaCheckedOff(haveThese, araMitama)).toBe(true);
  });

  test("stays as it was as the game changes", () => {
    const game = Game.newGame(timeline);
    const copy = game.copy();

    game.checkOff(stayAwake);

    expect(copy.isCheckedOff(stayAwake)).toBe(false);
  });
});

describe("the game's progress", () => {
  test("is the share of entries checked off", () => {
    const game = Game.newGame(timeline);

    game.checkOff(stayAwake);

    expect(game.progress).toBe(0.5);
  });

  test("counts only the entries on its Timeline", () => {
    const [araMitama] = haveThese.personas;
    const game = new Game(timeline, [bookworms.id, haveThese.idOf(araMitama)]);

    expect(game.progress).toBe(0);
  });
});

describe("a Persona checklist", () => {
  const { personas } = haveThese;
  const [araMitama, ...others] = personas;

  test("is checked off with its last Persona", () => {
    const game = Game.newGame(timeline);

    personas.forEach((persona) => game.checkOffPersona(haveThese, persona));

    expect(game.isCheckedOff(haveThese)).toBe(true);
  });

  test("isn't checked off while a Persona is left", () => {
    const game = Game.newGame(timeline);

    others.forEach((persona) => game.checkOffPersona(haveThese, persona));

    expect(game.isCheckedOff(haveThese)).toBe(false);
  });

  test("checked off has every Persona checked off", () => {
    const game = Game.newGame(timeline);

    game.checkOff(haveThese);

    personas.forEach((persona) => {
      expect(game.isPersonaCheckedOff(haveThese, persona)).toBe(true);
    });
  });

  test("is unchecked with any of its Personas", () => {
    const game = Game.newGame(timeline);

    game.checkOff(haveThese);
    game.uncheckPersona(haveThese, araMitama);

    expect(game.isCheckedOff(haveThese)).toBe(false);
  });

  test("keeps the others checked off when one is unchecked", () => {
    const game = Game.newGame(timeline);

    game.checkOff(haveThese);
    game.uncheckPersona(haveThese, araMitama);

    others.forEach((persona) => {
      expect(game.isPersonaCheckedOff(haveThese, persona)).toBe(true);
    });
  });

  test("unchecked has none of its Personas checked off", () => {
    const game = Game.newGame(timeline);

    personas.forEach((persona) => game.checkOffPersona(haveThese, persona));
    game.uncheck(haveThese);

    personas.forEach((persona) => {
      expect(game.isPersonaCheckedOff(haveThese, persona)).toBe(false);
    });
  });
});
