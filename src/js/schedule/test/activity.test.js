import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { ACTIVITY_TYPES } from "@constants";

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

    test("for a Social Link is a Social", () => {
        expect(fixture.kazushi).toBeInstanceOf(model.Social);
    });

    test("holds its answers as an Answers activity", () => {
        const [answers] = fixture.kazushi.activities;

        expect(answers).toBeInstanceOf(model.Answers);
        expect(answers.steps).toEqual([2, 1]);
    });

    test("for Personas is a Persona", () => {
        expect(fixture.velvetRoomPrep).toBeInstanceOf(model.Persona);
    });
});

describe("a Persona activity's lines", () => {
    test("are the Personas to have, then the ones to fuse", () => {
        const [toHave, toFuse] = fixture.velvetRoomPrep.lines;

        expect(toHave).toBeInstanceOf(model.PersonasToHave);
        expect(toFuse).toBeInstanceOf(model.PersonasToFuse);
    });

    test("count the Personas to have", () => {
        const [toHave] = fixture.velvetRoomPrep.lines;

        expect(toHave.text).toBe("Have these 2 Personas (cards or fusion)");
    });

    test("count the Personas to fuse", () => {
        const [, toFuse] = fixture.velvetRoomPrep.lines;

        expect(toFuse.text).toBe("Fuse 2 Personas");
    });

    test("count one Persona to have", () => {
        const id = "2009-04-21_dark_hour_persona_have";
        const toHave = new model.PersonasToHave(id, ["Pixie"]);

        expect(toHave.text).toBe("Have 1 Persona (cards or fusion)");
    });

    test("count one Persona to fuse", () => {
        const id = "2009-04-21_dark_hour_persona_fuse";
        const toFuse = new model.PersonasToFuse(id, ["Jack Frost"]);

        expect(toFuse.text).toBe("Fuse 1 Persona");
    });

    test("are saved under their entry's id, to have and to fuse", () => {
        const { id } = fixture.raw.velvetRoomPrep;
        const [toHave, toFuse] = fixture.velvetRoomPrep.lines;

        expect(toHave.id).toBe(`${id}_have`);
        expect(toFuse.id).toBe(`${id}_fuse`);
    });

    test("hold a check-off for each Persona, by name", () => {
        const [toHave] = fixture.velvetRoomPrep.lines;
        const [pixie, angel] = toHave.activities;

        expect(toHave.activities).toHaveLength(2);
        expect(pixie).toBeInstanceOf(model.PersonaCheckOff);
        expect(pixie.name).toBe("Pixie");
        expect(angel.name).toBe("Angel");
    });

    test("are only the Personas to have when there's none to fuse", () => {
        const { fusions, ...velvetRoomPrep } = fixture.raw.velvetRoomPrep;
        const entry = schema.ActivityTypes.parse(velvetRoomPrep);
        const { lines } = model.activityFactory(entry);

        expect(lines).toHaveLength(1);
        expect(lines[0]).toBeInstanceOf(model.PersonasToHave);
    });

    test("are only the Personas to fuse when there's none to have", () => {
        const { personas, ...velvetRoomPrep } = fixture.raw.velvetRoomPrep;
        const entry = schema.ActivityTypes.parse(velvetRoomPrep);
        const { lines } = model.activityFactory(entry);

        expect(lines).toHaveLength(1);
        expect(lines[0]).toBeInstanceOf(model.PersonasToFuse);
    });
});

describe("an activity's tags", () => {
    test("are its story, then where it's done", () => {
        expect(fixture.storyBattle.tags).toEqual(["story", "tartarus"]);
    });

    test("name its place, then the spot in it", () => {
        expect(fixture.buyTakoyaki.tags).toEqual(["strip mall", "octopia"]);
    });

    test("name its type", () => {
        expect(fixture.sellMaterials.tags).toEqual(["money"]);
    });

    test("for a stat name the stat in place of the type", () => {
        expect(fixture.stayAwake.tags).toEqual(["academics", "school"]);
    });

    test("for a Social Link name its Arcana in place of the type", () => {
        expect(fixture.goIntoBookworms.tags).toEqual([
            "hierophant",
            "strip mall",
        ]);
    });

    test("for answers are none", () => {
        const [answers] = fixture.kazushi.activities;

        expect(answers.tags).toEqual([]);
    });

    test("for Personas to have name the Persona type", () => {
        const [toHave] = fixture.velvetRoomPrep.lines;

        expect(toHave.tags).toEqual(["persona"]);
    });

    test("for Personas to fuse name the fuse type", () => {
        const [, toFuse] = fixture.velvetRoomPrep.lines;

        expect(toFuse.tags).toEqual(["fuse"]);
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

describe("an activity's entry", () => {
    test("refuses a stat the game doesn't have", () => {
        const stayAwake = { ...fixture.raw.stayAwake, stat: "luck" };

        expect(() => schema.ActivityTypes.parse(stayAwake)).toThrow(ZodError);
    });

    test("refuses a stat line without its stat", () => {
        const { stat, ...stayAwake } = fixture.raw.stayAwake;

        expect(() => schema.ActivityTypes.parse(stayAwake)).toThrow(ZodError);
    });

    test("refuses a Persona line without its Personas", () => {
        const persona = { type: ACTIVITY_TYPES.PERSONA };

        expect(() => schema.ActivityTypes.parse(persona)).toThrow(ZodError);
    });

    test("refuses a line to check off without its id", () => {
        const { id, ...buyTakoyaki } = fixture.raw.buyTakoyaki;
        const parse = () => schema.ActivityTypes.parse(buyTakoyaki);

        expect(parse).toThrow("a line that's checked off needs its id");
    });

    test("refuses Personas to check off without their id", () => {
        const { id, ...velvetRoomPrep } = fixture.raw.velvetRoomPrep;
        const parse = () => schema.ActivityTypes.parse(velvetRoomPrep);

        expect(parse).toThrow("a line that's checked off needs its id");
    });

    test("refuses an Arcana the game doesn't have", () => {
        const kazushi = { ...fixture.raw.kazushi, arcana: "jester" };

        expect(() => schema.ActivityTypes.parse(kazushi)).toThrow(ZodError);
    });

    test("refuses a field no activity has", () => {
        const reachFloor = { ...fixture.raw.reachFloor, floor: 22 };

        expect(() => schema.ActivityTypes.parse(reachFloor)).toThrow(ZodError);
    });

    test("refuses a spot without the place it's in", () => {
        const { location, ...buyTakoyaki } = fixture.raw.buyTakoyaki;

        expect(() => schema.ActivityTypes.parse(buyTakoyaki)).toThrow(ZodError);
    });
});
