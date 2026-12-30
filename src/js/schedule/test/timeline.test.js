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

describe("the Personas activity before a fusion", () => {
    const { havePixie, havePixieAndNekomata, fuseOmoikane } = raw;
    const april21 = raw.april21.date;
    const april22 = raw.april22.date;

    const findPersonasActivity = (timeline) =>
        timeline.personasLineBefore(timeline.activities.at(-1));

    test("is the last one before it, in its time of day", () => {
        const afternoon = [havePixie];
        const darkHour = [havePixieAndNekomata, fuseOmoikane];
        const timeline = Timeline.fromYAML([
            { date: april21, afternoon, dark_hour: darkHour },
        ]);

        const activity = findPersonasActivity(timeline);

        expect(activity.personas).toEqual(["Pixie", "Nekomata"]);
    });

    test("is in an earlier time of day", () => {
        const afternoon = [havePixie];
        const timeline = Timeline.fromYAML([
            { date: april21, afternoon, dark_hour: [fuseOmoikane] },
        ]);

        expect(findPersonasActivity(timeline).personas).toEqual(["Pixie"]);
    });

    test("is on an earlier day", () => {
        const timeline = Timeline.fromYAML([
            { date: april21, dark_hour: [havePixie] },
            { date: april22, evening: [fuseOmoikane] },
        ]);

        expect(findPersonasActivity(timeline).personas).toEqual(["Pixie"]);
    });

    test("passes over an earlier fusion", () => {
        const timeline = Timeline.fromYAML([
            { date: april21, dark_hour: [havePixie, fuseOmoikane] },
            { date: april22, evening: [fuseOmoikane] },
        ]);

        expect(findPersonasActivity(timeline).personas).toEqual(["Pixie"]);
    });

    test("is missing when no Personas activity comes before it", () => {
        const timeline = Timeline.fromYAML([
            { date: april21, dark_hour: [fuseOmoikane, havePixie] },
        ]);

        const [fusion] = timeline.activities;

        expect(timeline.personasLineBefore(fusion)).toBeUndefined();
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

describe("a Tartarus night", () => {
    const { date } = raw.april21;
    const { goToTartarus, reachFloor, karaokeSolo } = raw;

    test("is an evening at Tartarus with a dark hour after it", () => {
        const day = Day.fromYAML({
            date,
            evening: [goToTartarus],
            dark_hour: [reachFloor],
        });

        expect(day.isTartarusNight).toBe(true);
    });

    test("isn't an evening at Tartarus without a dark hour", () => {
        const day = Day.fromYAML({ date, evening: [goToTartarus] });

        expect(day.isTartarusNight).toBe(false);
    });

    test("isn't a dark hour without an evening at Tartarus", () => {
        const day = Day.fromYAML({
            date,
            evening: [karaokeSolo],
            dark_hour: [reachFloor],
        });

        expect(day.isTartarusNight).toBe(false);
    });
});

describe("the Arcana needed after a Tartarus night", () => {
    const { goToTartarus, reachFloor, foolStory } = raw;
    const { kazushi, practiceWithTeammate, streetMusician } = raw;

    const april21 = raw.april21.date;
    const april22 = raw.april22.date;
    const april28 = raw.april28.date;

    const tartarusNight = (date) => ({
        date,
        evening: [goToTartarus],
        dark_hour: [reachFloor],
    });

    const findNeededArcana = (...days) => {
        const timeline = Timeline.fromYAML(days);

        return timeline.arcanaNeededAfter(timeline.days[0]);
    };

    test("come soonest first", () => {
        const arcana = findNeededArcana(
            tartarusNight(april21),
            { date: april28, after_school: [kazushi] },
            { date: april22, after_school: [practiceWithTeammate] },
        );

        expect(arcana).toEqual(["strength", "chariot"]);
    });

    test("each come once", () => {
        const arcana = findNeededArcana(
            tartarusNight(april21),
            { date: april22, after_school: [kazushi] },
            { date: april28, after_school: [kazushi] },
        );

        expect(arcana).toEqual(["chariot"]);
    });

    test("leave out an automatic activity's", () => {
        const arcana = findNeededArcana(tartarusNight(april21), {
            date: april22,
            after_school: [foolStory, kazushi],
        });

        expect(arcana).toEqual(["chariot"]);
    });

    test("stop after the day of the next Tartarus night", () => {
        const nextNight = {
            ...tartarusNight(april22),
            after_school: [kazushi],
        };

        const arcana = findNeededArcana(tartarusNight(april21), nextNight, {
            date: april28,
            after_school: [practiceWithTeammate],
        });

        expect(arcana).toEqual(["chariot"]);
    });

    test("run to the end after the last Tartarus night", () => {
        const arcana = findNeededArcana(
            tartarusNight(april21),
            { date: april22, after_school: [kazushi] },
            { date: april28, after_school: [streetMusician] },
        );

        expect(arcana).toEqual(["chariot", "magician"]);
    });
});

describe("the Timeline loaded from schedule.yaml", () => {
    test("has a day for each day in it", async () => {
        const days = jsyaml.load(scheduleYaml);

        const timeline = await loadTimelineFromYAML();

        expect(timeline.days).toHaveLength(days.length);
    });
});
