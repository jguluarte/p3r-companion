import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { savedByMain } from "@js/core/test/fixtures.js";
import { SaveFile } from "@js/core/storage.svelte.js";

const lost = "Main's save lost this part: migrate it or get its user's go";

describe("a save written by main at 4644bed3", () => {
    beforeEach(() => {
        localStorage.setItem("p3r-companion", JSON.stringify(savedByMain));
    });

    afterEach(() => localStorage.clear());

    test("holds its registered Personas", async () => {
        const { compendium } = await SaveFile.load();

        expect(compendium.personas, lost).toEqual(["Orpheus", "Apsaras"]);
    });

    test("holds its completed activities", async () => {
        const completed = [
            "4-8_afternoon_charm_school",
            "4-9_morning_academics_school",
        ];

        const { activities } = await SaveFile.load();

        expect(activities.ids, lost).toEqual(completed);
    });

    test("holds its given answers", async () => {
        const given = ["4-8_afternoon_charm_school_answer-1"];

        const { answers } = await SaveFile.load();

        expect(answers.ids, lost).toEqual(given);
    });

    test("holds its owned DLC", async () => {
        const { dlc } = await SaveFile.load();

        expect(dlc.ids, lost).toEqual(["p5r-1"]);
    });

    test("holds its owned DLC without all owned", async () => {
        const { dlc } = await SaveFile.load();

        expect(dlc.hasAll, lost).toBe(false);
    });

    test("holds its settings", async () => {
        const { settings } = await SaveFile.load();

        expect(settings.shouldShowCompleted, lost).toBe(true);
    });

    test("holds its switch for showing DLC Personas", async () => {
        const { spoilers } = (await SaveFile.load()).settings;

        expect(spoilers.shouldShowDLCPersonas, lost).toBe(true);
    });

    test("holds its switch for showing all spoilers", async () => {
        const { spoilers } = (await SaveFile.load()).settings;

        expect(spoilers.shouldShowAll, lost).toBe(true);
    });

    test("holds each spoiler switch under showing all", async () => {
        const { spoilers } = (await SaveFile.load()).settings;

        spoilers.shouldShowAll = false;

        expect(spoilers.shouldShowAllPersonas, lost).toBe(true);
        expect(spoilers.shouldShowAllSocial, lost).toBe(true);
        expect(spoilers.shouldShowBondRewards, lost).toBe(true);
    });

    test("holds when it was last saved", async () => {
        const { lastSaved } = await SaveFile.load();

        expect(lastSaved, lost).toBe("2026-12-22T23:40:00.000Z");
    });
});
