import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import scheduleYaml from "@data/schedule.yaml?raw";

import { TIME_OF_DAY } from "@constants";
import { Day, DuplicateIds, Timeline } from "@js/schedule/timeline.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

import * as fixture from "./fixtures.js";

const { raw } = fixture;

describe("the Timeline", () => {
    test("holds its days in date order", () => {
        const timeline = Timeline.fromYAML([raw.may6, raw.april21]);
        const dates = timeline.days.map(({ date }) => date);

        expect(dates).toEqual([new Date(2009, 3, 21), new Date(2009, 4, 6)]);
    });

    test("refuses two activities that share an id", () => {
        const { date } = raw.april21;
        const darkHour = [raw.reachFloor, raw.goToTartarus];

        const load = () => Timeline.fromYAML([{ date, dark_hour: darkHour }]);

        expect(load).toThrow(DuplicateIds);
    });

    test("finds an activity by its id", () => {
        const timeline = fixture.createTimeline(raw.stayAwake, raw.reachLevel);

        const activity = timeline.activityWithId(fixture.reachLevel.id);

        expect(activity).toEqual(fixture.reachLevel);
    });
});

describe("the bond rank-ups", () => {
    test("are the activities that raise a bond's rank", () => {
        const timeline = fixture.createTimeline(raw.foolRank1, raw.kazushi);
        const ids = timeline.bondRankUps.map(({ id }) => id);

        expect(ids).toEqual([fixture.foolRank1.id, fixture.kazushi.id]);
    });

    test("leave out a bond's activity that raises no rank", () => {
        const timeline = fixture.createTimeline(raw.foolStory);

        expect(timeline.bondRankUps).toEqual([]);
    });

    test("leave out a stat's rank-up", () => {
        const timeline = fixture.createTimeline(raw.wildDuckBurger);

        expect(timeline.bondRankUps).toEqual([]);
    });
});

describe("a Day", () => {
    test("is on its date in the game, wherever the player is", () => {
        expect(fixture.april21.date).toEqual(new Date(2009, 3, 21));
    });

    test("groups its activities by time of day, as the day runs", () => {
        const { date, afternoon, dark_hour } = raw.april21;
        const day = Day.fromYAML({ date, dark_hour, afternoon });
        const times = day.timeSlots.map(({ time }) => time);

        expect(times).toEqual([TIME_OF_DAY.afternoon, TIME_OF_DAY.dark_hour]);
    });

    test("keeps a time of day's activities as written", () => {
        const darkHour = fixture.april21.timeSlots.find(
            ({ time }) => time === TIME_OF_DAY.dark_hour,
        );
        const words = darkHour.activities.map(({ text }) => text);

        expect(words).toEqual([raw.reachFloor.text, raw.reachLevel.text]);
    });

    test("refuses a key that isn't a time of day", () => {
        const { date, evening } = raw.april22;

        expect(() => Day.fromYAML({ date, night: evening })).toThrow(ZodError);
    });
});

describe("the Timeline loaded from schedule.yaml", () => {
    test("has a day for each day in it", async () => {
        const days = jsyaml.load(scheduleYaml);

        const timeline = await loadTimelineFromYAML();

        expect(timeline.days).toHaveLength(days.length);
    });
});
