import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Timeline } from "@js/schedule/timeline.js";
import { Activity, SocialLinkEvent } from "@js/schedule/schedule.js";

import * as fixture from "./fixtures.js";

const wordsOf = (schedules) => schedules.map((schedule) => schedule.text);

describe("the Timeline", () => {
  test("gives each entry the date and time of day it's under", () => {
    const timeline = Timeline.fromYAML([fixture.afternoon]);
    const [stayAwake] = timeline.schedules;

    expect(stayAwake.date).toEqual(new Date(2009, 3, 21));
    expect(stayAwake.timeOfDay).toBe(fixture.afternoon.time);
  });

  test("orders its Schedules by date, time of day, then as written", () => {
    const yaml = [fixture.evening, fixture.darkHour, fixture.afternoon];
    const timeline = Timeline.fromYAML(yaml);

    const { stayAwake, reachFloor, reachLevel, karaokeSolo } = fixture;
    const inOrder = [stayAwake, reachFloor, reachLevel, karaokeSolo];

    expect(wordsOf(timeline.schedules)).toEqual(wordsOf(inOrder));
  });

  test("makes a Social Link event of an entry of that type", () => {
    const [kazushi] = Timeline.fromYAML([fixture.afterSchool]).schedules;

    expect(kazushi).toBeInstanceOf(SocialLinkEvent);
  });

  test("makes an Activity of every other entry", () => {
    const [stayAwake] = Timeline.fromYAML([fixture.afternoon]).schedules;

    expect(stayAwake).toBeInstanceOf(Activity);
  });
});

describe("the Timeline's days", () => {
  test("are one per date, in order", () => {
    const yaml = [fixture.evening, fixture.darkHour, fixture.afternoon];
    const timeline = Timeline.fromYAML(yaml);
    const [april21, april22] = timeline.days;

    expect(timeline.days).toHaveLength(2);
    expect(april21.date).toEqual(new Date(2009, 3, 21));
    expect(april22.date).toEqual(new Date(2009, 3, 22));
  });

  test("group a day's Schedules by time of day", () => {
    const timeline = Timeline.fromYAML([fixture.darkHour, fixture.afternoon]);
    const [april21] = timeline.days;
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
    const yaml = [fixture.mayEvening, fixture.darkHour, fixture.evening];
    const timeline = Timeline.fromYAML(yaml);
    const [april, may] = timeline.months;

    expect(timeline.months).toHaveLength(2);
    expect(april.date.getMonth()).toBe(3);
    expect(may.date.getMonth()).toBe(4);
  });

  test("each hold their days", () => {
    const yaml = [fixture.mayEvening, fixture.darkHour, fixture.evening];
    const [april, may] = Timeline.fromYAML(yaml).months;

    expect(april.days).toHaveLength(2);
    expect(may.days).toHaveLength(1);
  });

  test("are dated by their first day", () => {
    const yaml = [fixture.mayEvening, fixture.darkHour, fixture.evening];
    const [april] = Timeline.fromYAML(yaml).months;

    expect(april.date).toEqual(new Date(2009, 3, 21));
  });
});
