import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Timeline } from "@js/schedule/timeline.js";

import * as raw from "./april.js";

const wordsOf = (schedules) => schedules.map((schedule) => schedule.text);

describe("the Timeline", () => {
  test("gives each entry the date and time of day it's under", () => {
    const timeline = Timeline.fromYAML([raw.afternoon]);
    const [stayAwake] = timeline.schedules;

    expect(stayAwake.date).toEqual(new Date(2009, 3, 21));
    expect(stayAwake.timeOfDay).toBe(TIME_OF_DAY.AFTERNOON);
  });

  test("orders its Schedules by date, time of day, then as written", () => {
    const yaml = [raw.darkHour, raw.afternoon, raw.evening];
    const timeline = Timeline.fromYAML(yaml);

    expect(wordsOf(timeline.schedules)).toEqual([
      "Karaoke solo",
      "Stay awake in class",
      "Reach floor 22",
      "Reach level 12",
      "Fuse these Personas",
    ]);
  });

  test("gives the Schedules before a date and time of day", () => {
    const yaml = [raw.darkHour, raw.afternoon, raw.evening];
    const timeline = Timeline.fromYAML(yaml);

    const april21Afternoon = {
      date: new Date(2009, 3, 21),
      timeOfDay: TIME_OF_DAY.AFTERNOON,
    };
    const before = timeline.schedulesBefore(april21Afternoon);

    expect(wordsOf(before)).toEqual(["Karaoke solo"]);
  });

  test("gives each entry an id by its day, time of day and place in it", () => {
    const timeline = Timeline.fromYAML([raw.darkHour]);
    const [, reachLevel] = timeline.schedules;

    expect(reachLevel.id).toBe("4-21-DH-1");
  });
});

describe("the Timeline's days", () => {
  test("are one per date, in order", () => {
    const yaml = [raw.darkHour, raw.afternoon, raw.evening];
    const timeline = Timeline.fromYAML(yaml);
    const [first, second] = timeline.days;

    expect(timeline.days).toHaveLength(2);
    expect(first.date).toEqual(new Date(2009, 3, 18));
    expect(second.date).toEqual(new Date(2009, 3, 21));
  });

  test("group a day's Schedules by time of day", () => {
    const timeline = Timeline.fromYAML([raw.darkHour, raw.afternoon]);
    const [april21] = timeline.days;
    const times = april21.times;

    expect([...times.keys()]).toEqual([
      TIME_OF_DAY.AFTERNOON,
      TIME_OF_DAY.DARK_HOUR,
    ]);
    expect(wordsOf(times.get(TIME_OF_DAY.DARK_HOUR))).toEqual([
      "Reach floor 22",
      "Reach level 12",
      "Fuse these Personas",
    ]);
  });

  test("know the free days since an earlier day", () => {
    const timeline = Timeline.fromYAML([raw.evening, raw.afternoon]);
    const [april18, april21] = timeline.days;

    expect(april21.freeDaysSince(april18)).toEqual([
      new Date(2009, 3, 19),
      new Date(2009, 3, 20),
    ]);
  });

  test("have no free days since the day before", () => {
    const april20 = { ...raw.evening, date: new Date("2009-04-20") };
    const timeline = Timeline.fromYAML([april20, raw.afternoon]);
    const [first, second] = timeline.days;

    expect(second.freeDaysSince(first)).toEqual([]);
  });
});
