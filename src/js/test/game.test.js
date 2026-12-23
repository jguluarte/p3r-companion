import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Day } from "@js/schedule/timeline.js";
import { FakeDb, FakeUser, FakeClaude } from "@js/test/fake_claude.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import {
    Game,
    UnknownPersona,
    UnknownTimeOfDay,
    AccountUnreachable,
    DateOutsideSchedule,
} from "@js/game.svelte.js";

const { raw } = fixture;

const settled = () => new Promise((resolve) => setTimeout(resolve));

const savedLater = (...registered) => ({ registered, savedAt: Date.now() + 1 });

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

describe("a Persona's registered state", () => {
    afterEach(() => localStorage.clear());

    test("is off on a device that has saved nothing", () => {
        const pixie = Game.load().persona("Pixie");

        expect(pixie.isRegistered).toBe(false);
    });

    test("comes back when the game loads again", () => {
        Game.load().persona("Pixie").isRegistered = true;

        expect(Game.load().persona("Pixie").isRegistered).toBe(true);
    });

    test("stays off when the game loads again after it's undone", () => {
        const pixie = Game.load().persona("Pixie");

        pixie.isRegistered = true;
        pixie.isRegistered = false;

        expect(Game.load().persona("Pixie").isRegistered).toBe(false);
    });

    test("stays on this device when the page has no account", async () => {
        const game = Game.load(new FakeClaude());

        game.persona("Pixie").isRegistered = true;
        await game.connected;

        expect(Game.load().persona("Pixie").isRegistered).toBe(true);
    });
});

describe("a Persona's registered state, on the account", () => {
    let account;
    let claude;

    beforeEach(() => {
        const db = new FakeDb();

        account = db.doc("data/users/player/p3r-companion");
        claude = new FakeClaude({ db, user: new FakeUser("player") });
    });

    afterEach(() => localStorage.clear());

    test("is sent when only this device changed", async () => {
        Game.load().persona("Pixie").isRegistered = true;

        await Game.load(claude).connected;
        await settled();

        expect(account.written).toHaveLength(1);
        expect(account.written[0].registered).toEqual(["Pixie"]);
    });

    test("is sent when this device changed after they agreed", async () => {
        account.saveFromAnotherDevice({
            registered: ["Jack Frost"],
            savedAt: 1,
        });
        await Game.load(claude).connected;

        Game.load().persona("Pixie").isRegistered = true;
        await Game.load(claude).connected;
        await settled();

        expect(account.written).toHaveLength(1);
        expect(account.written[0].registered).toEqual(["Jack Frost", "Pixie"]);
    });

    test("is taken from the account after this device sent", async () => {
        const firstPage = Game.load(claude);
        await firstPage.connected;

        firstPage.persona("Pixie").isRegistered = true;
        await settled();

        account.closePage();
        account.saveFromAnotherDevice(savedLater("Jack Frost"));

        const game = Game.load(claude);
        await game.connected;
        await settled();

        expect(game.persona("Jack Frost").isRegistered).toBe(true);
        expect(game.persona("Pixie").isRegistered).toBe(false);
        expect(account.written).toHaveLength(1);
    });

    test("is taken from the account when only it changed", async () => {
        account.saveFromAnotherDevice(savedLater("Pixie"));

        const game = Game.load(claude);
        await game.connected;
        await settled();

        expect(game.persona("Pixie").isRegistered).toBe(true);
        expect(account.written).toHaveLength(0);
    });

    test("stays as each side has it when both changed apart", async () => {
        Game.load().persona("Pixie").isRegistered = true;
        account.saveFromAnotherDevice(savedLater("Jack Frost"));

        const game = Game.load(claude);
        await game.connected;
        await settled();

        expect(game.persona("Pixie").isRegistered).toBe(true);
        expect(game.persona("Jack Frost").isRegistered).toBe(false);
        expect(account.written).toHaveLength(0);
    });

    test("stays on this device after both changed apart", async () => {
        Game.load().persona("Pixie").isRegistered = true;
        account.saveFromAnotherDevice(savedLater("Jack Frost"));

        const game = Game.load(claude);
        await game.connected;

        game.persona("Pixie").isRegistered = false;
        await settled();

        expect(account.written).toHaveLength(0);
    });

    test("isn't written while the account answers from cache", async () => {
        account.isOffline = true;

        const game = Game.load(claude);
        game.persona("Pixie").isRegistered = true;

        await expect(game.connected).rejects.toThrow(AccountUnreachable);
        expect(account.written).toHaveLength(0);
    });

    test("reaches the account when it changes here", async () => {
        const game = Game.load(claude);
        await game.connected;

        game.persona("Pixie").isRegistered = true;
        await settled();

        expect(account.written).toHaveLength(1);
        expect(account.written[0]).toEqual({
            registered: ["Pixie"],
            checkedOff: [],
            savedAt: expect.any(Number),
        });
    });

    test("changes when another device's save arrives", async () => {
        const game = Game.load(claude);
        await game.connected;

        account.saveFromAnotherDevice(savedLater("Pixie"));

        expect(game.persona("Pixie").isRegistered).toBe(true);
    });

    test("isn't undone by an older save arriving", async () => {
        const game = Game.load(claude);
        await game.connected;

        game.persona("Pixie").isRegistered = true;
        account.saveFromAnotherDevice({ registered: [], savedAt: 1 });

        expect(game.persona("Pixie").isRegistered).toBe(true);
    });
});

describe("a line's checked-off state", () => {
    afterEach(() => localStorage.clear());

    test("is off on a device that has saved nothing", () => {
        expect(Game.load().isCheckedOff(fixture.stayAwake)).toBe(false);
    });

    test("comes back when the game loads again", () => {
        Game.load().checkOff(fixture.stayAwake);

        expect(Game.load().isCheckedOff(fixture.stayAwake)).toBe(true);
    });

    test("stays off when the game loads again after it's undone", () => {
        const game = Game.load();

        game.checkOff(fixture.stayAwake);
        game.uncheck(fixture.stayAwake);

        expect(Game.load().isCheckedOff(fixture.stayAwake)).toBe(false);
    });

    test("stays when its line is reworded", () => {
        const stayAwake = { ...raw.stayAwake, text: "Don't doze off" };
        const day = Day.fromYAML({ ...raw.april21, afternoon: [stayAwake] });
        const [reworded] = day.times.get(TIME_OF_DAY.afternoon);

        Game.load().checkOff(fixture.stayAwake);

        expect(Game.load().isCheckedOff(reworded)).toBe(true);
    });

    test("stays when its line moves to another day", () => {
        const day = Day.fromYAML({ ...raw.may6, evening: [raw.stayAwake] });
        const [moved] = day.times.get(TIME_OF_DAY.evening);

        Game.load().checkOff(fixture.stayAwake);

        expect(Game.load().isCheckedOff(moved)).toBe(true);
    });
});

describe("a line's checked-off state, on the account", () => {
    let account;
    let claude;

    beforeEach(() => {
        const db = new FakeDb();

        account = db.doc("data/users/player/p3r-companion");
        claude = new FakeClaude({ db, user: new FakeUser("player") });
    });

    afterEach(() => localStorage.clear());

    test("reaches the account when it changes here", async () => {
        const game = Game.load(claude);
        await game.connected;

        game.checkOff(fixture.stayAwake);
        await settled();

        expect(account.written).toHaveLength(1);
        expect(account.written[0].checkedOff).toEqual([raw.stayAwake.id]);
    });

    test("changes when another device's save arrives", async () => {
        const game = Game.load(claude);
        await game.connected;

        account.saveFromAnotherDevice({
            checkedOff: [raw.stayAwake.id],
            savedAt: Date.now() + 1,
        });

        expect(game.isCheckedOff(fixture.stayAwake)).toBe(true);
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
