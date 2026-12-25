import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test, vi } from "vitest";

import scheduleYaml from "@data/schedule.yaml?raw";

import { ARCANA, TIME_OF_DAY } from "@constants";
import { Activities } from "@js/core/activities.js";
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
});

describe("the bond ranks", () => {
    const timeline = fixture.timelineOf(
        raw.foolRank1,
        raw.foolStory,
        raw.kazushi,
        raw.wildDuckBurger,
        raw.foolRank2,
    );

    test("hold each bond at the highest rank completed", () => {
        const activities = new Activities([fixture.foolRank2.id], vi.fn());

        expect(timeline.bondRanks(activities).get("fool")).toBe(2);
    });

    test("hold a bond at 0 while none of its rank-ups is completed", () => {
        const activities = new Activities([], vi.fn());

        expect(timeline.bondRanks(activities).get("fool")).toBe(0);
    });

    test("leave out the lines that aren't its Arcana's rank-ups", () => {
        const otherLines = [
            fixture.foolStory,
            fixture.kazushi,
            fixture.wildDuckBurger,
        ];

        const ids = otherLines.map(({ id }) => id);
        const activities = new Activities(ids, vi.fn());

        expect(timeline.bondRanks(activities).get("fool")).toBe(0);
    });

    test("hold every Arcana the game has", () => {
        const activities = new Activities([], vi.fn());
        const arcana = [...timeline.bondRanks(activities).keys()];

        expect(arcana).toEqual(Object.values(ARCANA));
    });
});

describe("a Day", () => {
    test("is on its date in the game, wherever the player is", () => {
        expect(fixture.april21.date).toEqual(new Date(2009, 3, 21));
    });

    test("groups its activities by time of day, as the day runs", () => {
        const { date, afternoon, dark_hour } = raw.april21;
        const day = Day.fromYAML({ date, dark_hour, afternoon });
        const times = day.times.map(({ time }) => time);

        expect(times).toEqual([TIME_OF_DAY.afternoon, TIME_OF_DAY.dark_hour]);
    });

    test("keeps a time of day's activities as written", () => {
        const darkHour = fixture.april21.times.find(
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
