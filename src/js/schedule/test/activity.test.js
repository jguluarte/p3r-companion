import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { JOB, MAX_RANK } from "@constants";
import * as model from "@js/schedule/activity.js";
import * as schema from "@js/schedule/schema.js";

import * as fixture from "./fixtures.js";

describe("an activity", () => {
    test("with no type of its own is a plain Activity", () => {
        expect(fixture.buyTakoyaki).toBeInstanceOf(model.Activity);
    });

    test("for a stat is a Stat", () => {
        expect(fixture.stayAwake).toBeInstanceOf(model.Stat);
    });

    test("for a part-time job is a Job", () => {
        expect(fixture.washDishes).toBeInstanceOf(model.Job);
    });

    test("for a part-time job raises the stats its job raises", () => {
        expect(fixture.washDishes.stat).toEqual(["charm", "courage"]);
    });

    test("for every job lists the stats it raises", () => {
        for (const job of Object.values(JOB)) {
            expect(new model.Job({ job }).stat).toBeInstanceOf(Array);
        }
    });

    test("for a request is a Request", () => {
        expect(fixture.findKey).toBeInstanceOf(model.Request);
    });

    test("for a request with no number is a Request", () => {
        expect(fixture.readRequests).toBeInstanceOf(model.Request);
    });

    test("for a Linked Episode is a LinkedEpisode", () => {
        expect(fixture.junpei).toBeInstanceOf(model.LinkedEpisode);
    });

    test("for a Social Link is a Social", () => {
        expect(fixture.kazushi).toBeInstanceOf(model.Social);
    });

    test("for Personas to have is a Compendium", () => {
        expect(fixture.havePixie).toBeInstanceOf(model.Compendium);
    });

    test("for Personas to fuse is a Fusion", () => {
        expect(fixture.fuseOmoikane).toBeInstanceOf(model.Fusion);
    });

    test("for a Social Link whose answers branch is a Branched", () => {
        expect(fixture.practiceWithTeammate).toBeInstanceOf(model.Branched);
    });

    test("holds its answers, in order", () => {
        const texts = fixture.kazushi.answers.map(({ text }) => text);

        expect(texts).toEqual([2, 1]);
    });

    test("holds each of its answer branches, in order", () => {
        const branches = [
            [1, "Any"],
            [2, 1, "Any"],
        ];

        expect(fixture.practiceWithTeammate.answer_branches).toEqual(branches);
    });

    test("holds its steps, in order", () => {
        const steps = [
            "Listen by the fountain",
            "Ask about the song",
            "Bring a coffee",
        ];

        expect(fixture.streetMusician.steps).toEqual(steps);
    });

    test("holds the trophy it earns", () => {
        expect(fixture.clearMenu.trophy).toBe("Clean Plate");
    });
});

describe("an activity's tags", () => {
    test("are its story, then where it's done", () => {
        expect(fixture.storyBattle.tags).toEqual(["story", "tartarus"]);
    });

    test("name its place, then the spot in it", () => {
        expect(fixture.buyTakoyaki.tags).toEqual(["strip mall", "octopia"]);
    });

    test("end with its flags, in order", () => {
        const tags = ["academics", "dorm", "optional", "hangout"];

        expect(fixture.studyTogether.tags).toEqual(tags);
    });

    test("for a stat name the stat in place of the type", () => {
        expect(fixture.stayAwake.tags).toEqual(["academics", "school"]);
    });

    test("for a job name the job, then the stats it raises", () => {
        expect(fixture.washDishes.tags).toEqual([
            "cafe",
            "charm",
            "courage",
            "strip mall",
        ]);
    });

    test("for a request name its type, then its number", () => {
        expect(fixture.findKey.tags).toEqual(["request", "#7", "school"]);
    });

    test("for a request end with its flags, after its place", () => {
        const tags = ["request", "#8", "school", "missable"];

        expect(fixture.returnNotebook.tags).toEqual(tags);
    });

    test("for a request with no number name only its type", () => {
        expect(fixture.readRequests.tags).toEqual(["request"]);
    });

    test("for a Linked Episode name whose it is, then its number", () => {
        expect(fixture.junpei.tags).toEqual(["junpei", "#1"]);
    });

    test("for a Linked Episode's ending name it in place of a number", () => {
        expect(fixture.junpeiEnding.tags).toEqual(["junpei", "#ending"]);
    });

    test("for a Social Link name its Arcana in place of the type", () => {
        expect(fixture.goIntoBookworms.tags).toEqual([
            "hierophant",
            "strip mall",
        ]);
    });

    test("for Personas to have name the persona type", () => {
        expect(fixture.havePixie.tags).toEqual(["persona"]);
    });

    test("for Personas to fuse name the fusion type", () => {
        expect(fixture.fuseOmoikane.tags).toEqual(["fusion"]);
    });
});

describe("an activity's id", () => {
    test("starts with the date and time of day it's on", () => {
        const [kazushi] = fixture.april28.activities;

        expect(kazushi.id).toBe("4-28_after-school_chariot_rank-3");
    });

    test("names its type", () => {
        expect(fixture.readRequests.id).toBe("4-21_evening_request");
    });

    test("leaves out its flags", () => {
        expect(fixture.watchMovie.id).toBe("4-21_evening_dorm");
    });

    test("ends with its place, then the spot in it", () => {
        expect(fixture.buyTakoyaki.id).toBe("4-21_evening_strip-mall_octopia");
    });

    test("for a stat names the stat in place of the type", () => {
        expect(fixture.stayAwake.id).toBe("4-21_evening_academics_school");
    });

    test("for a job names its type, then the job", () => {
        expect(fixture.washDishes.id).toBe("4-21_evening_job_cafe_strip-mall");
    });

    test("for a request names its type, then its number", () => {
        expect(fixture.findKey.id).toBe("4-21_evening_request_7_school");
    });

    test("for a Linked Episode names its type, character and number", () => {
        expect(fixture.junpei.id).toBe("4-21_evening_linked-episode_junpei_1");
    });

    test("for a Linked Episode's ending names it in place of a number", () => {
        const id = "4-21_evening_linked-episode_junpei_ending";

        expect(fixture.junpeiEnding.id).toBe(id);
    });

    test("for a Social Link names its Arcana in place of the type", () => {
        const id = "4-21_evening_hierophant_strip-mall";

        expect(fixture.goIntoBookworms.id).toBe(id);
    });

    test("for a rank up names the rank, before its place", () => {
        const id = "4-21_evening_courage_rank-2_strip-mall_wild-duck-burger";

        expect(fixture.wildDuckBurger.id).toBe(id);
    });

    test("for Personas to have names the persona type", () => {
        expect(fixture.havePixie.id).toBe("4-21_evening_persona");
    });

    test("for Personas to fuse names the fusion type", () => {
        expect(fixture.fuseOmoikane.id).toBe("4-21_evening_fusion");
    });

    test("is the one written in its entry, when it has one", () => {
        expect(fixture.reachLevel.id).toBe("4-21_level-12");
    });
});

describe("an answer's id", () => {
    test("is its activity's id, then its place among the answers", () => {
        const [, second] = fixture.multiAnswerActivity.answers;

        expect(second.id).toBe("4-23_after-school_strength_answer-2");
    });
});

describe("a ranked activity", () => {
    test("ranks up when its entry names a rank", () => {
        expect(fixture.wildDuckBurger.hasRankUp).toBe(true);
    });

    test("doesn't rank up when its entry names none", () => {
        expect(fixture.stayAwake.hasRankUp).toBe(false);
    });
});

describe("a stat activity", () => {
    test("at its stat's top rank is maxed", () => {
        const rank = MAX_RANK.STAT;
        const maxCourage = new model.Stat({ ...fixture.wildDuckBurger, rank });

        expect(maxCourage.isMaxed).toBe(true);
    });

    test("below its stat's top rank isn't maxed", () => {
        expect(fixture.wildDuckBurger.isMaxed).toBe(false);
    });
});

describe("an activity's entry", () => {
    test("refuses a stat the game doesn't have", () => {
        const stayAwake = { ...fixture.raw.stayAwake, stat: "luck" };

        expect(() => schema.ActivityTypes.parse(stayAwake)).toThrow(ZodError);
    });

    test("refuses a stat activity without its stat", () => {
        const { stat, ...stayAwake } = fixture.raw.stayAwake;

        expect(() => schema.ActivityTypes.parse(stayAwake)).toThrow(ZodError);
    });

    test("refuses a rank that isn't a number", () => {
        const entry = { ...fixture.raw.wildDuckBurger, rank: "maxed" };

        expect(() => schema.ActivityTypes.parse(entry)).toThrow(ZodError);
    });

    test("refuses a stat rank above the stats' top rank", () => {
        const rank = MAX_RANK.STAT + 1;
        const entry = { ...fixture.raw.wildDuckBurger, rank };

        expect(() => schema.ActivityTypes.parse(entry)).toThrow(ZodError);
    });

    test("for a Social Link reaches the Social Links' top rank", () => {
        const rank = MAX_RANK.SOCIAL;
        const entry = { ...fixture.raw.kazushi, rank };

        const kazushi = schema.ActivityTypes.parse(entry);

        expect(kazushi.rank).toBe(rank);
    });

    test("refuses a Social Link rank above the Social Links' top rank", () => {
        const rank = MAX_RANK.SOCIAL + 1;
        const entry = { ...fixture.raw.kazushi, rank };

        expect(() => schema.ActivityTypes.parse(entry)).toThrow(ZodError);
    });

    test("for a job reads as a Part-time job", () => {
        const washDishes = schema.ActivityTypes.parse(fixture.raw.washDishes);

        expect(washDishes.type).toBe("job");
        expect(washDishes.text).toBe("Part-time job");
    });

    test("for a job keeps its own text", () => {
        const text = "Part-time job (Closing)";
        const raw = { ...fixture.raw.washDishes, text };

        const washDishes = schema.ActivityTypes.parse(raw);

        expect(washDishes.text).toBe(text);
    });

    test("refuses a job the game doesn't have", () => {
        const washDishes = { ...fixture.raw.washDishes, job: "lifeguard" };

        expect(() => schema.ActivityTypes.parse(washDishes)).toThrow(ZodError);
    });

    test("refuses a job that writes its own stats", () => {
        const washDishes = { ...fixture.raw.washDishes, stat: "academics" };

        expect(() => schema.ActivityTypes.parse(washDishes)).toThrow(ZodError);
    });

    test("refuses a job with a rank", () => {
        const washDishes = { ...fixture.raw.washDishes, rank: 2 };

        expect(() => schema.ActivityTypes.parse(washDishes)).toThrow(ZodError);
    });

    test("for a request reads as a request", () => {
        const findKey = schema.ActivityTypes.parse(fixture.raw.findKey);

        expect(findKey.type).toBe("request");
    });

    test("refuses a request number the game doesn't have", () => {
        const findKey = { ...fixture.raw.findKey, request: 0 };

        expect(() => schema.ActivityTypes.parse(findKey)).toThrow(ZodError);
    });

    test("refuses a request with a rank", () => {
        const findKey = { ...fixture.raw.findKey, rank: 2 };

        expect(() => schema.ActivityTypes.parse(findKey)).toThrow(ZodError);
    });

    test("for a Linked Episode reads as a Linked Episode", () => {
        const junpei = schema.ActivityTypes.parse(fixture.raw.junpei);

        expect(junpei.type).toBe("linked episode");
        expect(junpei.text).toBe("Linked Episode");
    });

    test("refuses a Linked Episode the game doesn't have", () => {
        const junpei = { ...fixture.raw.junpei, character: "taro" };

        expect(() => schema.ActivityTypes.parse(junpei)).toThrow(ZodError);
    });

    test("for a Linked Episode's ending reads as its ending", () => {
        const raw = fixture.raw.junpeiEnding;

        expect(schema.ActivityTypes.parse(raw).episode).toBe("ending");
    });

    test("refuses a Linked Episode named by any other word", () => {
        const junpei = { ...fixture.raw.junpei, episode: "finale" };

        expect(() => schema.ActivityTypes.parse(junpei)).toThrow(ZodError);
    });

    test("refuses a Linked Episode with a rank", () => {
        const junpei = { ...fixture.raw.junpei, rank: 2 };

        expect(() => schema.ActivityTypes.parse(junpei)).toThrow(ZodError);
    });

    test("refuses an Arcana the game doesn't have", () => {
        const kazushi = { ...fixture.raw.kazushi, arcana: "jester" };

        expect(() => schema.ActivityTypes.parse(kazushi)).toThrow(ZodError);
    });

    test("refuses a field no activity has", () => {
        const reachFloor = { ...fixture.raw.reachFloor, floor: 22 };

        expect(() => schema.ActivityTypes.parse(reachFloor)).toThrow(ZodError);
    });

    test("refuses a flag the schedule doesn't have", () => {
        const flags = ["urgent"];
        const study = { ...fixture.raw.studyTogether, flags };

        expect(() => schema.ActivityTypes.parse(study)).toThrow(ZodError);
    });

    test("refuses Personas to have and to fuse in one entry", () => {
        const { havePixie, fuseOmoikane } = fixture.raw;
        const haveAndFuse = { ...havePixie, ...fuseOmoikane };

        expect(() => schema.ActivityTypes.parse(haveAndFuse)).toThrow(ZodError);
    });

    test("refuses answers and answer branches in one entry", () => {
        const answers = [2, 1];
        const practice = { ...fixture.raw.practiceWithTeammate, answers };

        expect(() => schema.ActivityTypes.parse(practice)).toThrow(ZodError);
    });

    test("refuses a step with steps of its own", () => {
        const steps = [{ text: "Ask about the song", steps: ["Hum it back"] }];
        const musician = { ...fixture.raw.streetMusician, steps };

        expect(() => schema.ActivityTypes.parse(musician)).toThrow(ZodError);
    });

    test("refuses a trophy that isn't a name", () => {
        const clearMenu = { ...fixture.raw.clearMenu, trophy: true };

        expect(() => schema.ActivityTypes.parse(clearMenu)).toThrow(ZodError);
    });

    test("refuses a spot without the place it's in", () => {
        const { location, ...buyTakoyaki } = fixture.raw.buyTakoyaki;

        expect(() => schema.ActivityTypes.parse(buyTakoyaki)).toThrow(ZodError);
    });

    test("refuses a spot written as its place", () => {
        const buyTakoyaki = { ...fixture.raw.buyTakoyaki, location: "octopia" };

        expect(() => schema.ActivityTypes.parse(buyTakoyaki)).toThrow(ZodError);
    });
});

describe("an activity, against another", () => {
    const [stayAwake, reachFloor, reachLevel] = fixture.april21.activities;
    const [karaokeSolo] = fixture.april22.activities;

    test("is after one on an earlier day", () => {
        expect(karaokeSolo.isAfter(reachLevel)).toBe(true);
    });

    test("isn't after one on a later day", () => {
        expect(reachLevel.isAfter(karaokeSolo)).toBe(false);
    });

    test("is after one at an earlier time of the same day", () => {
        expect(reachFloor.isAfter(stayAwake)).toBe(true);
    });

    test("isn't after one listed before it at the same time of day", () => {
        expect(reachLevel.isAfter(reachFloor)).toBe(false);
    });
});
