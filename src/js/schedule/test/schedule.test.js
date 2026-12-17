import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { SOCIAL_STAT, TIME_OF_DAY } from "@constants";
import { UnknownArcana, arcanaNamed } from "@js/arcana/arcana.js";
import { UnknownPersona, personaNamed } from "@js/persona/persona.js";
import {
  KIND,
  Activity,
  SocialLinkEvent,
  PersonaChecklist,
  scheduleFromYAML,
} from "@js/schedule/schedule.js";

import * as raw from "./april.js";

describe("a Schedule", () => {
  test("is on its day in the game, wherever the player is", () => {
    const reachFloor = Activity.fromYAML(raw.reachFloor);

    expect(reachFloor.date).toEqual(new Date(2009, 3, 21));
  });

  test("has its time of day, kind and words", () => {
    const reachFloor = Activity.fromYAML(raw.reachFloor);

    expect(reachFloor.timeOfDay).toBe(TIME_OF_DAY.DARK_HOUR);
    expect(reachFloor.kind).toBe(KIND.TARTARUS);
    expect(reachFloor.text).toBe("Reach floor 22");
  });

  test("throws on a time of day the game doesn't have", () => {
    const reachFloor = { ...raw.reachFloor, time: "Brunch" };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });

  test("throws on a field it doesn't have", () => {
    const reachFloor = { ...raw.reachFloor, floor: 22 };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });
});

describe("a forced event", () => {
  test("is forced when its entry says so", () => {
    const storyBattle = Activity.fromYAML(raw.storyBattle);

    expect(storyBattle.isForced).toBe(true);
  });

  test("is not forced when its entry doesn't say", () => {
    const reachFloor = Activity.fromYAML(raw.reachFloor);

    expect(reachFloor.isForced).toBe(false);
  });
});

describe("an Activity", () => {
  test("has the stat it raises", () => {
    const stayAwake = Activity.fromYAML(raw.stayAwake);

    expect(stayAwake.stat).toBe(SOCIAL_STAT.ACADEMICS);
  });

  test("may have no kind and no stat", () => {
    const skipWeapons = Activity.fromYAML(raw.skipWeapons);

    expect(skipWeapons.kind).toBeUndefined();
    expect(skipWeapons.stat).toBeUndefined();
  });

  test("for a stat has the rank it raises the stat to", () => {
    const wildDuckBurger = Activity.fromYAML(raw.wildDuckBurger);

    expect(wildDuckBurger.kind).toBe(KIND.STAT);
    expect(wildDuckBurger.stat).toBe(SOCIAL_STAT.COURAGE);
    expect(wildDuckBurger.rank).toBe(2);
  });

  test("for a stat throws without the stat", () => {
    const { stat, ...wildDuckBurger } = raw.wildDuckBurger;

    expect(() => Activity.fromYAML(wildDuckBurger)).toThrow(ZodError);
  });

  test("throws on a stat the game doesn't have", () => {
    const stayAwake = { ...raw.stayAwake, stat: "Luck" };

    expect(() => Activity.fromYAML(stayAwake)).toThrow(ZodError);
  });

  test("throws on a kind the schedule doesn't have", () => {
    const reachFloor = { ...raw.reachFloor, kind: "dungeon" };

    expect(() => Activity.fromYAML(reachFloor)).toThrow(ZodError);
  });
});

describe("a Social Link event", () => {
  test("has its Arcana, the rank it reaches and the answers to pick", () => {
    const kazushi = SocialLinkEvent.fromYAML(raw.kazushi);

    expect(kazushi.arcana).toBe(arcanaNamed("Chariot"));
    expect(kazushi.rank).toBe(2);
    expect(kazushi.answers).toEqual([2, "Any", "Any"]);
  });

  test("may reach no rank and have no answers", () => {
    const bookworms = SocialLinkEvent.fromYAML(raw.bookworms);

    expect(bookworms.rank).toBeUndefined();
    expect(bookworms.answers).toBeUndefined();
  });

  test("throws on an Arcana the game doesn't have", () => {
    const kazushi = { ...raw.kazushi, arcana: "Joker" };

    expect(() => SocialLinkEvent.fromYAML(kazushi)).toThrow(UnknownArcana);
  });

  test("throws on an answer that is neither a number nor Any", () => {
    const kazushi = { ...raw.kazushi, answers: [2, "Either"] };

    expect(() => SocialLinkEvent.fromYAML(kazushi)).toThrow(ZodError);
  });
});

describe("a Persona checklist", () => {
  test("has its Personas, in order", () => {
    const fuseThese = PersonaChecklist.fromYAML(raw.fuseThese);

    expect(fuseThese.personas).toEqual([
      personaNamed("Jack Frost"),
      personaNamed("Omoikane"),
    ]);
  });

  test("gives each Persona an id by its place on the list", () => {
    const haveThese = PersonaChecklist.fromYAML(raw.haveThese);

    expect(haveThese.idOf(personaNamed("Omoikane"))).toBe("4-21-DH-4~1");
  });

  test("throws on a Persona the game doesn't have", () => {
    const fuseThese = { ...raw.fuseThese, personas: ["Jack Frots"] };

    expect(() => PersonaChecklist.fromYAML(fuseThese)).toThrow(UnknownPersona);
  });
});

describe("scheduleFromYAML", () => {
  test("reads each entry as its kind", () => {
    expect(scheduleFromYAML(raw.kazushi)).toBeInstanceOf(SocialLinkEvent);
    expect(scheduleFromYAML(raw.haveThese)).toBeInstanceOf(PersonaChecklist);
    expect(scheduleFromYAML(raw.fuseThese)).toBeInstanceOf(PersonaChecklist);
    expect(scheduleFromYAML(raw.reachFloor)).toBeInstanceOf(Activity);
  });

  test("reads an entry with no kind as an Activity", () => {
    expect(scheduleFromYAML(raw.skipWeapons)).toBeInstanceOf(Activity);
  });
});
