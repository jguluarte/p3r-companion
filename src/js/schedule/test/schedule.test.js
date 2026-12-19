import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { LOCATION } from "@constants";
import { Activity } from "@js/schedule/schedule.js";
import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

import * as fixture from "./fixtures.js";

describe("an Activity", () => {
  test("is on its day in the game, wherever the player is", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.date).toEqual(new Date(2009, 3, 21));
  });

  test("has its time of day", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.timeOfDay).toBe(fixture.reachFloor.time);
  });

  test("has its words", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.text).toBe(fixture.reachFloor.text);
  });

  test("has the place it's done at, when its entry names one", () => {
    const youreTheAnswer = Activity.fromYAML(fixture.youreTheAnswer);

    expect(youreTheAnswer.location).toEqual(fixture.youreTheAnswer.location);
  });

  test("has the one place its entry writes plainly, as a list", () => {
    const buyMadBull = { ...fixture.buyMadBull, location: LOCATION.DORM };

    expect(Activity.fromYAML(buyMadBull).location).toEqual([LOCATION.DORM]);
  });

  test("has each place its location names, widest first", () => {
    const buyMadBull = Activity.fromYAML(fixture.buyMadBull);

    expect(buyMadBull.location).toEqual(fixture.buyMadBull.location);
  });

  test("has no place when its entry names none", () => {
    const buyWeapons = Activity.fromYAML(fixture.buyWeapons);

    expect(buyWeapons.location).toEqual([]);
  });

  test("may have no Arcana", () => {
    const buyTakoyaki = Activity.fromYAML(fixture.buyTakoyaki);

    expect(buyTakoyaki.arcana).toBeUndefined();
  });

  test("throws on a time of day the game doesn't have", () => {
    const reachFloor = { ...fixture.reachFloor, time: "Brunch" };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });

  test("throws on a field it doesn't have", () => {
    const reachFloor = { ...fixture.reachFloor, floor: 22 };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });
});

describe("a forced event", () => {
  test("is forced when its entry says so", () => {
    const storyBattle = Activity.fromYAML(fixture.storyBattle);

    expect(storyBattle.isForced).toBe(true);
  });

  test("is not forced when its entry doesn't say", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.isForced).toBe(false);
  });
});

describe("a warning", () => {
  test("is a warning when its entry says so", () => {
    const buyWeapons = Activity.fromYAML(fixture.buyWeapons);

    expect(buyWeapons.isWarning).toBe(true);
  });

  test("is not a warning when its entry doesn't say", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.isWarning).toBe(false);
  });
});

describe("an Activity's type and stat", () => {
  test("has its type", () => {
    const sellMaterials = Activity.fromYAML(fixture.sellMaterials);

    expect(sellMaterials.type).toBe(fixture.sellMaterials.type);
  });

  test("may have no type", () => {
    const buyTakoyaki = Activity.fromYAML(fixture.buyTakoyaki);

    expect(buyTakoyaki.type).toBeUndefined();
  });

  test("has the stat it raises", () => {
    const stayAwake = Activity.fromYAML(fixture.stayAwake);

    expect(stayAwake.stat).toBe(fixture.stayAwake.stat);
  });

  test("may raise no stat", () => {
    const buyTakoyaki = Activity.fromYAML(fixture.buyTakoyaki);

    expect(buyTakoyaki.stat).toBeUndefined();
  });

  test("for a stat has the rank it raises the stat to", () => {
    const wildDuckBurger = Activity.fromYAML(fixture.wildDuckBurger);

    expect(wildDuckBurger.rank).toBe(fixture.wildDuckBurger.rank);
  });

  test("throws on a stat the game doesn't have", () => {
    const stayAwake = { ...fixture.stayAwake, stat: "Luck" };

    expect(() => Activity.fromYAML(stayAwake)).toThrow(ZodError);
  });

  test("throws on a type the schedule doesn't have", () => {
    const reachFloor = { ...fixture.reachFloor, type: "dungeon" };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });
});

describe("a Social Link event", () => {
  test("has the one Arcana its entry names", () => {
    const kazushi = Activity.fromYAML(fixture.kazushi);

    expect(kazushi.arcana).toBe(new Arcana(fixture.kazushi.arcana));
  });

  test("has the rank it raises its Social Link to", () => {
    const kazushi = Activity.fromYAML(fixture.kazushi);

    expect(kazushi.rank).toBe(fixture.kazushi.rank);
  });

  test("may raise no rank", () => {
    const goIntoBookworms = Activity.fromYAML(fixture.goIntoBookworms);

    expect(goIntoBookworms.rank).toBeUndefined();
  });

  test("has its dialogue answers, in order", () => {
    const kazushi = Activity.fromYAML(fixture.kazushi);

    expect(kazushi.answers).toEqual(fixture.kazushi.answers);
  });

  test("takes Any where any answer will do", () => {
    const oldCouple = Activity.fromYAML(fixture.oldCouple);

    expect(oldCouple.answers).toEqual(fixture.oldCouple.answers);
  });

  test("has no answers when its entry names none", () => {
    const goIntoBookworms = Activity.fromYAML(fixture.goIntoBookworms);

    expect(goIntoBookworms.answers).toEqual([]);
  });

  test("throws on an Arcana the game doesn't have", () => {
    const kazushi = { ...fixture.kazushi, arcana: "Jester" };

    expect(() => Activity.fromYAML(kazushi)).toThrow(UnknownArcana);
  });

  test("throws on an answer that is neither an option number nor Any", () => {
    const kazushi = { ...fixture.kazushi, answers: [2, "any"] };

    expect(() => Activity.fromYAML(kazushi)).toThrow(ZodError);
  });

  test("throws on a rank a Social Link doesn't have", () => {
    const kazushi = { ...fixture.kazushi, rank: 11 };

    expect(() => Activity.fromYAML(kazushi)).toThrow(ZodError);
  });
});
