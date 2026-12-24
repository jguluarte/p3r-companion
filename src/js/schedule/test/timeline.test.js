import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Day, DuplicateId, Timeline } from "@js/schedule/timeline.js";

import * as fixture from "./fixtures.js";

const { raw } = fixture;

describe("the Timeline", () => {
    test("holds its days in date order", () => {
        const timeline = Timeline.fromYAML([raw.may6, raw.april21]);
        const dates = timeline.days.map(({ date }) => date);

        expect(dates).toEqual([new Date(2009, 3, 21), new Date(2009, 4, 6)]);
    });

    test("refuses two activities that share an id, naming both", () => {
        const { date } = raw.april21;
        const darkHour = [raw.reachFloor, raw.goToTartarus];

        const load = () => Timeline.fromYAML([{ date, dark_hour: darkHour }]);

        expect(load).toThrow(DuplicateId);
        expect(load).toThrow('"Reach floor 22" and "Go to Tartarus"');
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
