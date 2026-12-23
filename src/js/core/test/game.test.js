import { afterEach, describe, expect, test, vi } from "vitest";

import { TIME_OF_DAY } from "@constants";
import {
    Game,
    UnknownPersona,
    UnknownTimeOfDay,
    DateOutsideSchedule,
} from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

describe("the game's Personas", () => {
    test("are every Persona in personas.yaml", () => {
        const game = Game.load();

        expect(game.personas).toHaveLength(194);
    });

    test("are found by name", () => {
        const game = Game.load();

        expect(game.persona("Pixie").name).toBe("Pixie");
    });

    test("refuse a name that isn't a Persona", () => {
        const game = Game.load();

        expect(() => game.persona("Pixy")).toThrow(UnknownPersona);
    });
});

describe("the game's compendium", () => {
    afterEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    test("is empty on a device that has saved nothing", () => {
        const { compendium } = Game.load();

        expect(compendium.registered).toEqual([]);
    });

    test("holds the Personas the device saved", () => {
        const save = { registered: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(save));

        expect(Game.load().compendium.has(fixture.pixie)).toBe(true);
    });

    test("saves a registered Persona to the device", () => {
        Game.load().compendium.register(fixture.pixie);

        const saved = JSON.parse(localStorage.getItem("p3r-companion"));

        expect(saved).toEqual({ registered: ["Pixie"] });
    });

    test("keeps a registered Persona when the game loads again", () => {
        Game.load().compendium.register(fixture.pixie);

        expect(Game.load().compendium.has(fixture.pixie)).toBe(true);
    });

    test("leaves out an unregistered Persona when the game loads again", () => {
        const { compendium } = Game.load();

        compendium.register(fixture.pixie);
        compendium.unregister(fixture.pixie);

        expect(Game.load().compendium.has(fixture.pixie)).toBe(false);
    });

    test("is read from the companion's own key on the device", () => {
        const getItem = vi.spyOn(localStorage, "getItem");

        Game.load();

        expect(getItem.mock.calls).toEqual([["p3r-companion"]]);
    });

    test("is written to the companion's own key on the device", () => {
        Game.load().compendium.register(fixture.pixie);

        expect(Object.keys(localStorage)).toEqual(["p3r-companion"]);
    });
});

describe("the game's date", () => {
    test("takes a day in the schedule", () => {
        const game = new Game();
        const date = new Date(2009, 3, 21);

        game.date = date;

        expect(game.date).toBe(date);
    });

    test("refuses the day before the schedule starts", () => {
        const game = new Game();
        const date = new Date(2009, 3, 7);

        expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
    });

    test("refuses the day after the schedule ends", () => {
        const game = new Game();
        const date = new Date(2010, 2, 5);

        expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
    });
});

describe("the game's time of day", () => {
    test("takes a time of day", () => {
        const game = new Game();
        const timeOfDay = TIME_OF_DAY.after_school;

        game.timeOfDay = timeOfDay;

        expect(game.timeOfDay).toBe(timeOfDay);
    });

    test("refuses one it doesn't know", () => {
        const game = new Game();

        expect(() => (game.timeOfDay = "Brunch")).toThrow(UnknownTimeOfDay);
    });
});
