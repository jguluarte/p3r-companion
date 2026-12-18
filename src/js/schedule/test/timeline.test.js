import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Timeline } from "@js/schedule/timeline.js";
import {
  Warning,
  Activity,
  StatBoost,
  PersonaGoal,
  SocialLinkEvent,
} from "@js/schedule/schedule.js";

import * as fixture from "./fixtures.js";

const wordsOf = (schedules) => schedules.map((schedule) => schedule.text);

describe("the Timeline", () => {
  test("gives each entry the date it's under", () => {
    const timeline = Timeline.fromYAML([fixture.april21]);
    const [stayAwake, reachFloor] = timeline.schedules;

    expect(stayAwake.date).toEqual(new Date(2009, 3, 21));
    expect(reachFloor.date).toEqual(new Date(2009, 3, 21));
  });

  test("gives each entry the time of day its key names", () => {
    const timeline = Timeline.fromYAML([fixture.april21]);
    const [stayAwake, reachFloor] = timeline.schedules;

    expect(stayAwake.timeOfDay).toBe(TIME_OF_DAY.AFTERNOON);
    expect(reachFloor.timeOfDay).toBe(TIME_OF_DAY.DARK_HOUR);
  });

  test("refuses a key that isn't a time of day", () => {
    const { date, evening } = fixture.april22;
    const yaml = [{ date, night: evening }];

    expect(() => Timeline.fromYAML(yaml)).toThrow(ZodError);
  });

  test("orders its Schedules by date, time of day, then as written", () => {
    const timeline = Timeline.fromYAML([fixture.april22, fixture.april21]);

    const { stayAwake, reachFloor, reachLevel, karaokeSolo } = fixture;
    const inOrder = [stayAwake, reachFloor, reachLevel, karaokeSolo];

    expect(wordsOf(timeline.schedules)).toEqual(wordsOf(inOrder));
  });

  test("orders a day's times of day as it runs, not as keyed", () => {
    const { april21 } = fixture;
    const darkHourFirst = {
      date: april21.date,
      dark_hour: april21.dark_hour,
      afternoon: april21.afternoon,
    };
    const timeline = Timeline.fromYAML([darkHourFirst]);

    const { stayAwake, reachFloor, reachLevel } = fixture;
    const inOrder = [stayAwake, reachFloor, reachLevel];

    expect(wordsOf(timeline.schedules)).toEqual(wordsOf(inOrder));
  });

  test("makes an Activity of an activity with no type", () => {
    const timeline = Timeline.fromYAML([fixture.may6]);
    const [goToTartarus] = timeline.schedules;

    expect(goToTartarus).toBeInstanceOf(Activity);
  });

  test("makes an Activity of an activity typed money", () => {
    const timeline = Timeline.fromYAML([fixture.sellMaterialsDay]);
    const [sellMaterials] = timeline.schedules;

    expect(sellMaterials).toBeInstanceOf(Activity);
  });

  test("makes a Warning of an activity typed warning", () => {
    const timeline = Timeline.fromYAML([fixture.buyWeaponsDay]);
    const [buyWeapons] = timeline.schedules;

    expect(buyWeapons).toBeInstanceOf(Warning);
  });

  test("makes a stat boost of an activity typed stat", () => {
    const timeline = Timeline.fromYAML([fixture.april22]);
    const [karaokeSolo] = timeline.schedules;

    expect(karaokeSolo).toBeInstanceOf(StatBoost);
  });

  test("makes a Social Link event of an activity typed social", () => {
    const timeline = Timeline.fromYAML([fixture.april28]);
    const [kazushi] = timeline.schedules;

    expect(kazushi).toBeInstanceOf(SocialLinkEvent);
  });

  test("makes a Persona goal of an activity typed persona", () => {
    const timeline = Timeline.fromYAML([fixture.personaGoalDay], fixture.game);
    const [goal] = timeline.schedules;

    expect(goal).toBeInstanceOf(PersonaGoal);
  });

  test("refuses an activity of a type the schedule doesn't have", () => {
    const [goToTartarus] = fixture.may6.evening;
    const evening = [{ ...goToTartarus, type: "dungeon" }];
    const may6 = { ...fixture.may6, evening };

    expect(() => Timeline.fromYAML([may6])).toThrow(ZodError);
  });
});

describe("the Timeline's days", () => {
  test("are one per date, in order", () => {
    const timeline = Timeline.fromYAML([fixture.april22, fixture.april21]);
    const [april21, april22] = timeline.days;

    expect(timeline.days).toHaveLength(2);
    expect(april21.date).toEqual(new Date(2009, 3, 21));
    expect(april22.date).toEqual(new Date(2009, 3, 22));
  });

  test("group a day's Schedules by time of day", () => {
    const [april21] = Timeline.fromYAML([fixture.april21]).days;
    const times = april21.times;

    const { reachFloor, reachLevel } = fixture;

    expect([...times.keys()]).toEqual([
      TIME_OF_DAY.AFTERNOON,
      TIME_OF_DAY.DARK_HOUR,
    ]);
    expect(wordsOf(times.get(TIME_OF_DAY.DARK_HOUR))).toEqual(
      wordsOf([reachFloor, reachLevel]),
    );
  });
});

describe("the Timeline's months", () => {
  test("are one per month, in order", () => {
    const yaml = [fixture.may6, fixture.april21, fixture.april22];
    const timeline = Timeline.fromYAML(yaml);
    const [april, may] = timeline.months;

    expect(timeline.months).toHaveLength(2);
    expect(april.date.getMonth()).toBe(3);
    expect(may.date.getMonth()).toBe(4);
  });

  test("each hold their days", () => {
    const yaml = [fixture.may6, fixture.april21, fixture.april22];
    const [april, may] = Timeline.fromYAML(yaml).months;

    expect(april.days).toHaveLength(2);
    expect(may.days).toHaveLength(1);
  });

  test("are dated by their first day", () => {
    const yaml = [fixture.may6, fixture.april21, fixture.april22];
    const [april] = Timeline.fromYAML(yaml).months;

    expect(april.date).toEqual(new Date(2009, 3, 21));
  });
});
