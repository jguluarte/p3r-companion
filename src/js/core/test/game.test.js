import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { TIME_OF_DAY } from "@constants";
import {
    Game,
    UnknownPersona,
    UnknownTimeOfDay,
    DateOutsideSchedule,
} from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { FakeDb, FakeUser, FakeClaude } from "./fake_claude.js";

describe("the game's Personas", () => {
    test("are every Persona in personas.yaml", async () => {
        const game = await Game.load();

        expect(game.personas).toHaveLength(194);
    });

    test("are found by name", async () => {
        const game = await Game.load();

        expect(game.persona("Pixie").name).toBe("Pixie");
    });

    test("refuse a name that isn't a Persona", async () => {
        const game = await Game.load();

        expect(() => game.persona("Pixy")).toThrow(UnknownPersona);
    });
});

describe("the game's compendium", () => {
    afterEach(() => localStorage.clear());

    test("is empty on a device that has saved nothing", async () => {
        const { compendium } = await Game.load();

        expect(compendium.registered).toEqual([]);
    });

    test("holds the Personas the device saved", async () => {
        const save = { registered: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(save));

        const { compendium } = await Game.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("saves a registered Persona to the device", async () => {
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        const saved = JSON.parse(localStorage.getItem("p3r-companion"));

        expect(saved).toEqual({ registered: ["Pixie"] });
    });

    test("keeps a registered Persona when the game loads again", async () => {
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        const reloaded = await Game.load();

        expect(reloaded.compendium.has(fixture.pixie)).toBe(true);
    });

    test("leaves out an unregistered Persona when the game loads again", async () => {
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);
        compendium.unregister(fixture.pixie);

        const reloaded = await Game.load();

        expect(reloaded.compendium.has(fixture.pixie)).toBe(false);
    });
});

describe("the game's compendium with an account", () => {
    let doc;

    const savedOnDevice = () => {
        return JSON.parse(localStorage.getItem("p3r-companion"));
    };
    const sendsGoOut = () => new Promise((resolve) => setTimeout(resolve));

    beforeEach(() => {
        const db = new FakeDb();
        const player = "player-1";
        const user = new FakeUser(player);

        doc = db.doc(`data/users/${player}/p3r-companion`);
        vi.stubGlobal("claude", new FakeClaude({ db, user }));
    });

    afterEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());
    afterEach(() => vi.unstubAllGlobals());

    test("saves a registered Persona to the device and the account", async () => {
        const { compendium } = await Game.load();
        const save = { registered: ["Pixie"] };

        compendium.register(fixture.pixie);
        await sendsGoOut();

        expect(savedOnDevice()).toEqual(save);
        expect(doc.stored).toEqual(save);
    });

    test("holds the account's Personas over the device's", async () => {
        const deviceSave = { registered: ["Jack Frost"] };

        localStorage.setItem("p3r-companion", JSON.stringify(deviceSave));
        doc.stored = { registered: ["Pixie"] };

        const { compendium } = await Game.load();

        expect(compendium.registered).toEqual(["Pixie"]);
    });

    test("replaces the device's save with the account's", async () => {
        const deviceSave = { registered: ["Jack Frost"] };
        const save = { registered: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(deviceSave));
        doc.stored = save;

        await Game.load();

        expect(savedOnDevice()).toEqual(save);
    });

    test("sends the device's save to an account that holds none", async () => {
        const save = { registered: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(save));

        await Game.load();
        await sendsGoOut();

        expect(doc.sent).toEqual([save]);
    });

    test("sends nothing to an account that answered from its cache", async () => {
        doc.isOffline = true;

        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);
        await sendsGoOut();

        expect(doc.sent).toEqual([]);
    });

    test("keeps the device's save when the account refuses it", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { compendium } = await Game.load();

        doc.isRefusingWrites = true;
        compendium.register(fixture.pixie);
        await sendsGoOut();

        expect(savedOnDevice()).toEqual({ registered: ["Pixie"] });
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
