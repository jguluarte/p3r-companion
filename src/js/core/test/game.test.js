import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { TIME_OF_DAY } from "@constants";
import {
    Game,
    UnknownPersona,
    UnknownTimeOfDay,
    DateOutsideSchedule,
} from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { Device, Account } from "@js/core/storage.js";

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

describe("a new game", () => {
    afterEach(() => localStorage.clear());

    test("has every Persona in personas.yaml", () => {
        expect(Game.new().personas).toHaveLength(194);
    });

    test("has nothing registered, whatever the device saved", () => {
        Device.write({ registered: ["Pixie"] });

        expect(Game.new().compendium.registered).toEqual([]);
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

        expect(saved.registered).toEqual(["Pixie"]);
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

describe("a save the game makes", () => {
    afterEach(() => localStorage.clear());
    afterEach(() => vi.useRealTimers());

    test("records when it was made", async () => {
        const now = new Date(2026, 11, 22, 23, 40);

        vi.useFakeTimers({ now, toFake: ["Date"] });

        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        expect(Device.read().savedAt).toBe(now.toISOString());
    });
});

describe("the game with an account", () => {
    const deviceSave = { registered: ["Jack Frost"] };
    const accountSave = { registered: ["Pixie"] };

    const connectAccountHolding = (saved) => {
        const account = { saved, write: vi.fn() };

        vi.spyOn(Account, "connect").mockResolvedValue(account);

        return account;
    };

    afterEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    test("saves a registered Persona to the account", async () => {
        const account = connectAccountHolding(null);
        const { compendium } = await Game.load();
        const save = expect.objectContaining({ registered: ["Pixie"] });

        compendium.register(fixture.pixie);

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("loads a save when both hold the same Personas", async () => {
        const deviceTime = "2026-12-22T23:40:00.000Z";
        const accountTime = "2026-12-21T09:10:00.000Z";

        Device.write({ ...accountSave, savedAt: deviceTime });
        connectAccountHolding({ ...accountSave, savedAt: accountTime });

        const { compendium } = await Game.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("sends the device's save to an account that holds none", async () => {
        const account = connectAccountHolding(null);

        Device.write(deviceSave);
        await Game.load();

        expect(account.write).toHaveBeenCalledWith(deviceSave);
    });

    test("loads the account's save on a device that has never saved", async () => {
        connectAccountHolding(accountSave);

        const { compendium } = await Game.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("writes the account's save to a device that has never saved", async () => {
        connectAccountHolding(accountSave);

        await Game.load();

        expect(Device.read()).toEqual(accountSave);
    });

    test("loads the device's save when the account's differs", async () => {
        connectAccountHolding(accountSave);

        Device.write(deviceSave);
        const { compendium } = await Game.load();

        expect(compendium.has(fixture.jackFrost)).toBe(true);
    });

    test("sends nothing to an account whose save differs", async () => {
        const account = connectAccountHolding(accountSave);

        Device.write(deviceSave);
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        expect(account.write).not.toHaveBeenCalled();
    });
});
