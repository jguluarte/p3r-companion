import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import {
  Game,
  UnknownPersona,
  UnknownTimeOfDay,
  DateOutsideSchedule,
} from "@js/game.svelte.js";

import * as personaFixture from "@js/persona/test/fixtures.js";

describe("the game's Personas", () => {
  test("are every Persona in personas.yaml", () => {
    const game = Game.load();

    expect(game.personas).toHaveLength(194);
  });

  test("hold each Persona by its name", () => {
    const { pixie } = personaFixture;
    const game = new Game([pixie]);

    expect(game.findPersona(pixie.name)).toBe(pixie);
  });

  test("hold no Persona by a name the game doesn't have", () => {
    const game = new Game([personaFixture.pixie]);

    expect(() => game.findPersona("Pixy")).toThrow(UnknownPersona);
  });
});

describe("the game's date", () => {
  test("takes a day in the schedule", () => {
    const game = new Game();
    const date = new Date(2009, 3, 21);

    game.date = date;

    expect(game.date).toBe(date);
  });

  test("refuses the day before the schedule starts", () => {
    const game = new Game();
    const date = new Date(2009, 3, 7);

    expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
  });

  test("refuses the day after the schedule ends", () => {
    const game = new Game();
    const date = new Date(2010, 2, 5);

    expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
  });
});

describe("the game's time of day", () => {
  test("takes a time of day", () => {
    const game = new Game();
    const timeOfDay = TIME_OF_DAY.AFTER_SCHOOL;

    game.timeOfDay = timeOfDay;

    expect(game.timeOfDay).toBe(timeOfDay);
  });

  test("refuses one it doesn't know", () => {
    const game = new Game();

    expect(() => (game.timeOfDay = "Brunch")).toThrow(UnknownTimeOfDay);
  });
});
