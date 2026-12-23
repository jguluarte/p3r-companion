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

    test("holds the Personas it needs as a Persona activity", () => {
        const [persona] = fixture.havePersonas.activities;

        expect(persona).toBeInstanceOf(model.Persona);
    });

    test("for only Personas to have is a Persona", () => {
        const [{ fusions, ...persona }] = fixture.raw.havePersonas.activities;
        const entry = schema.ActivityTypes.parse(persona);

        expect(model.activityFactory(entry)).toBeInstanceOf(model.Persona);
    });

    test("for only Personas to fuse is a Persona", () => {
        const [{ personas, ...persona }] = fixture.raw.havePersonas.activities;
        const entry = schema.ActivityTypes.parse(persona);

        expect(model.activityFactory(entry)).toBeInstanceOf(model.Persona);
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
