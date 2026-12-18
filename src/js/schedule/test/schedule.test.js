import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { SCHEDULE_TYPE } from "@constants";
import { Activity } from "@js/schedule/schedule.js";

import * as fixture from "./fixtures.js";

describe("a Schedule", () => {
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

describe("an Activity", () => {
  test("has its type", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(reachFloor.type).toBe(fixture.reachFloor.type);
  });

  test("may have no type", () => {
    const buyTakoyaki = Activity.fromYAML(fixture.buyTakoyaki);

    expect(buyTakoyaki.type).toBeUndefined();
  });

  test("may be a warning", () => {
    const buyWeapons = Activity.fromYAML(fixture.buyWeapons);

    expect(buyWeapons.type).toBe(SCHEDULE_TYPE.WARNING);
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

  test("has the place it's done at, when its entry names one", () => {
    const youreTheAnswer = Activity.fromYAML(fixture.youreTheAnswer);

    expect(youreTheAnswer.location).toEqual(fixture.youreTheAnswer.location);
  });

  test("has each place its location names, widest first", () => {
    const buyMadBull = Activity.fromYAML(fixture.buyMadBull);

    expect(buyMadBull.location).toEqual(fixture.buyMadBull.location);
  });

  test("has no place when its entry names none", () => {
    const stayAwake = Activity.fromYAML(fixture.stayAwake);

    expect(stayAwake.location).toEqual([]);
  });

  test("throws on a location written as one string", () => {
    const buyMadBull = { ...fixture.buyMadBull, location: "Dorm" };

    expect(() => Activity.fromYAML(buyMadBull)).toThrow(ZodError);
  });

  test("for a stat throws without the stat", () => {
    const { stat, ...wildDuckBurger } = fixture.wildDuckBurger;

    expect(() => Activity.fromYAML(wildDuckBurger)).toThrow(ZodError);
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
