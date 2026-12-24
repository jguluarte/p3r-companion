import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { TIME_OF_DAY } from "@constants";
import {
    Game,
    Conflict,
    UnknownTimeOfDay,
    DateOutsideSchedule,
} from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import * as bond from "@js/social_bond/test/fixtures.js";
import { Persona } from "@js/persona/persona.js";
import { UnknownPersona } from "@js/core/roster.js";
import { Timeline } from "@js/schedule/timeline.js";
import { Device, Account } from "@js/core/storage.js";
import { SocialBond } from "@js/social_bond/social_bond.js";
import {
    foolRank1,
    foolRank10,
    stayAwake,
    buyTakoyaki,
} from "@js/schedule/test/fixtures.js";

describe("the game's Personas", () => {
    test("are every Persona in personas.yaml", () => {
        const game = Game.new();

        expect(game.personas).toHaveLength(194);
    });

    test("are found by name", () => {
        const game = Game.new();

        expect(game.persona("Pixie").name).toBe("Pixie");
    });

    test("refuse a name that isn't a Persona", () => {
        const game = Game.new();

        expect(() => game.persona("Pixy")).toThrow(UnknownPersona);
    });
});

describe("the game's available Personas", () => {
    const personas = [fixture.jackFrost, fixture.arsene, fixture.izanagi];

    test("leave out every DLC Persona while no pack is owned", () => {
        const game = new Game(personas);

        expect(game.availablePersonas).toEqual([fixture.jackFrost]);
    });

    test("hold the Personas of a pack the save names", () => {
        const save = { owned_dlc: ["p5r-1"] };
        const game = new Game(personas, save);

        expect(game.availablePersonas).toEqual([
            fixture.jackFrost,
            fixture.arsene,
        ]);
    });
});

describe("the game's available Personas, by what holds them back", () => {
    const timeline = new Timeline([]);
    const fool = SocialBond.fromYAML(bond.raw.fool, [foolRank1, foolRank10]);

    test("leave out the one a bond rewards until it is at rank 10", () => {
        const personas = [fixture.jackFrost, fixture.blackFrost];
        const save = { log: [foolRank1.id] };
        const game = new Game(personas, save, null, null, timeline, [fool]);

        expect(game.availablePersonas).toEqual([fixture.jackFrost]);
    });

    test("hold the one a bond rewards once it is at rank 10", () => {
        const personas = [fixture.jackFrost, fixture.blackFrost];
        const save = { log: [foolRank10.id] };
        const game = new Game(personas, save, null, null, timeline, [fool]);

        expect(game.availablePersonas).toEqual([
            fixture.jackFrost,
            fixture.blackFrost,
        ]);
    });

    test("leave out one the data gives an unlock", () => {
        const forneus = Persona.fromYAML({
            ...fixture.raw.forneus,
            unlock: "Finish a request",
        });

        const personas = [fixture.jackFrost, forneus];
        const save = { log: [] };
        const game = new Game(personas, save, null, null, timeline, [fool]);

        expect(game.availablePersonas).toEqual([fixture.jackFrost]);
    });
});

describe("the game's Social Bonds", () => {
    test("are raised by the Schedule's lines of their Arcana", () => {
        const { socialBonds } = Game.new();
        const fool = socialBonds.find(({ arcana }) => arcana.name === "fool");

        expect(fool.rankUps[0].id).toBe("4-18_evening_fool_rank-1");
    });
});

describe("the game's formed Social Bonds", () => {
    test("are the ones with a completed rank-up", () => {
        const save = { log: [foolRank1.id] };
        const timeline = new Timeline([]);
        const socialBonds = [bond.fool];
        const game = new Game([], save, null, null, timeline, socialBonds);

        expect(game.formedSocialBonds).toEqual([bond.fool]);
    });

    test("leave out one with no completed rank-up", () => {
        const save = { log: [] };
        const timeline = new Timeline([]);
        const socialBonds = [bond.fool];
        const game = new Game([], save, null, null, timeline, socialBonds);

        expect(game.formedSocialBonds).toEqual([]);
    });
});

describe("a new game", () => {
    afterEach(() => localStorage.clear());

    test("has nothing registered, whatever the device saved", () => {
        Device.write({ persona: ["Pixie"] });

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
        const save = { persona: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(save));

        const { compendium } = await Game.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("saves a registered Persona to the device", async () => {
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        const saved = JSON.parse(localStorage.getItem("p3r-companion"));

        expect(saved.persona).toEqual(["Pixie"]);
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

describe("the game's activities", () => {
    afterEach(() => localStorage.clear());

    test("are none in a save holding only registered Personas", async () => {
        Device.write({ persona: ["Pixie"] });

        const { activities } = await Game.load();

        expect(activities.ids).toEqual([]);
    });

    test("save a completed activity to the device", async () => {
        const { activities } = await Game.load();

        activities.complete(stayAwake);

        expect(Device.read().log).toEqual([stayAwake.id]);
    });

    test("keep a completed activity when the game loads again", async () => {
        const { activities } = await Game.load();

        activities.complete(stayAwake);

        const reloaded = await Game.load();

        expect(reloaded.activities.isCompleted(stayAwake)).toBe(true);
    });

    test("leave out an uncompleted activity on the next load", async () => {
        const { activities } = await Game.load();

        activities.complete(stayAwake);
        activities.uncomplete(stayAwake);

        const reloaded = await Game.load();

        expect(reloaded.activities.isCompleted(stayAwake)).toBe(false);
    });
});

describe("the game's owned DLC", () => {
    afterEach(() => localStorage.clear());

    test("hold the packs the device saved", async () => {
        const pack = dlcPackWithId("p5r-1");

        Device.write({ owned_dlc: [pack.id] });

        const { ownedDLC } = await Game.load();

        expect(ownedDLC.has(pack)).toBe(true);
    });
});

describe("the game's date", () => {
    test("takes a day in the schedule", () => {
        const game = Game.new();
        const date = new Date(2009, 3, 21);

        game.date = date;

        expect(game.date).toBe(date);
    });

    test("refuses the day before the schedule starts", () => {
        const game = Game.new();
        const date = new Date(2009, 3, 7);

        expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
    });

    test("refuses the day after the schedule ends", () => {
        const game = Game.new();
        const date = new Date(2010, 2, 5);

        expect(() => (game.date = date)).toThrow(DateOutsideSchedule);
    });
});

describe("the game's time of day", () => {
    test("takes a time of day", () => {
        const game = Game.new();
        const timeOfDay = TIME_OF_DAY.after_school;

        game.timeOfDay = timeOfDay;

        expect(game.timeOfDay).toBe(timeOfDay);
    });

    test("refuses one it doesn't know", () => {
        const game = Game.new();

        expect(() => (game.timeOfDay = "Brunch")).toThrow(UnknownTimeOfDay);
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

        expect(Device.read().last_modified).toBe(now.toISOString());
    });
});

describe("the game with an account", () => {
    const deviceSave = {
        persona: ["Jack Frost"],
        log: [],
        owned_dlc: [],
        last_modified: "2026-12-22T23:40:00.000Z",
    };
    const accountSave = { ...deviceSave, persona: ["Pixie"] };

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
        const save = expect.objectContaining({ persona: ["Pixie"] });

        compendium.register(fixture.pixie);

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("saves a completed activity to the account", async () => {
        const account = connectAccountHolding(null);
        const { activities } = await Game.load();
        const save = expect.objectContaining({ log: [buyTakoyaki.id] });

        activities.complete(buyTakoyaki);

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("loads saves that differ only in when they were made", async () => {
        const deviceTime = "2026-12-22T23:40:00.000Z";
        const accountTime = "2026-12-21T09:10:00.000Z";
        const savedOnDevice = { ...accountSave, last_modified: deviceTime };
        const savedOnAccount = { ...accountSave, last_modified: accountTime };

        Device.write(savedOnDevice);

        const account = connectAccountHolding(savedOnAccount);
        const { compendium, conflict } = await Game.load();

        expect(conflict).toBeNull();
        expect(compendium.has(fixture.pixie)).toBe(true);
        expect(account.write).not.toHaveBeenCalled();
        expect(Device.read()).toEqual(savedOnDevice);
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

    test("holds both saves in a conflict when they differ", async () => {
        connectAccountHolding(accountSave);

        Device.write(deviceSave);
        const { conflict } = await Game.load();

        expect(conflict.deviceSave).toEqual(deviceSave);
        expect(conflict.accountSave).toEqual(accountSave);
    });

    test("holds both saves when completed activities differ", async () => {
        const savedOnDevice = { ...accountSave, log: [buyTakoyaki.id] };

        connectAccountHolding(accountSave);

        Device.write(savedOnDevice);
        const { conflict } = await Game.load();

        expect(conflict.deviceSave).toEqual(savedOnDevice);
        expect(conflict.accountSave).toEqual(accountSave);
    });

    test("holds both saves when owned DLC differs", async () => {
        const savedOnDevice = { ...accountSave, owned_dlc: ["p5r-1"] };

        connectAccountHolding(accountSave);

        Device.write(savedOnDevice);
        const { conflict } = await Game.load();

        expect(conflict.deviceSave).toEqual(savedOnDevice);
        expect(conflict.accountSave).toEqual(accountSave);
    });

    test("writes neither save while they differ", async () => {
        const account = connectAccountHolding(accountSave);

        Device.write(deviceSave);
        await Game.load();

        expect(Device.read()).toEqual(deviceSave);
        expect(account.write).not.toHaveBeenCalled();
    });

    test("sends nothing to an account whose save differs", async () => {
        const account = connectAccountHolding(accountSave);

        Device.write(deviceSave);
        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        expect(account.write).not.toHaveBeenCalled();
    });

    test("sends nothing when only completed activities differ", async () => {
        const account = connectAccountHolding(accountSave);

        Device.write({ ...accountSave, log: [buyTakoyaki.id] });
        const { activities } = await Game.load();

        activities.complete(stayAwake);

        expect(account.write).not.toHaveBeenCalled();
    });
});

describe("a conflict between saves", () => {
    const deviceSave = {
        persona: ["Jack Frost"],
        log: [],
        owned_dlc: [],
        last_modified: "2026-12-22T23:40:00.000Z",
    };
    const accountSave = { ...deviceSave, persona: ["Pixie"] };

    let account;

    beforeEach(() => (account = { saved: accountSave, write: vi.fn() }));

    afterEach(() => localStorage.clear());

    test("writes the picked save to the device", async () => {
        const conflict = new Conflict(deviceSave, account);

        await conflict.resolve(accountSave);

        expect(Device.read()).toEqual(accountSave);
    });

    test("sends the picked save to the account", async () => {
        const conflict = new Conflict(deviceSave, account);

        await conflict.resolve(deviceSave);

        expect(account.write).toHaveBeenCalledWith(deviceSave);
    });
});
