import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { stayAwake, buyTakoyaki } from "@js/schedule/test/fixtures.js";
import { Device, Account, Conflict } from "@js/core/storage.svelte.js";

const snapshot = (data, metadata = { fromCache: false }) => {
    return { exists: data !== null, data: () => data, metadata };
};

let db, doc;

beforeEach(() => {
    doc = { get: vi.fn(async () => snapshot(null)), set: vi.fn() };
    db = { doc: vi.fn(() => doc) };

    const user = { id: async () => "player-1" };
    const use = async (name) => ({ db, user })[name];

    vi.stubGlobal("claude", { use });
});

afterEach(() => vi.useRealTimers());
afterEach(() => vi.restoreAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("a save stored under its earlier field names", () => {
    afterEach(() => localStorage.clear());

    test("is read as persona, log and last_modified", () => {
        const lastNight = "2026-12-22T23:40:00.000Z";

        Device.write({
            registered: ["Pixie"],
            completed: [stayAwake.id],
            savedAt: lastNight,
        });

        expect(Device.read()).toEqual({
            persona: ["Pixie"],
            log: [stayAwake.id],
            owned_dlc: [],
            last_modified: lastNight,
        });
    });
});

describe("a save stored before it named owned_dlc", () => {
    afterEach(() => localStorage.clear());

    test("is read with none", () => {
        const save = {
            persona: ["Pixie"],
            log: [stayAwake.id],
            last_modified: "2026-12-22T23:40:00.000Z",
        };

        Device.write(save);

        expect(Device.read()).toEqual({ ...save, owned_dlc: [] });
    });
});

describe("the account", () => {
    test("connects with the save it holds", async () => {
        const save = {
            persona: ["Pixie"],
            log: [],
            owned_dlc: [],
            last_modified: "2026-12-22T23:40:00.000Z",
        };

        doc.get.mockResolvedValue(snapshot(save));

        const account = await Account.connect();

        expect(account.saved).toEqual(save);
    });

    test("connects with no save when it holds none", async () => {
        const account = await Account.connect();

        expect(account.saved).toBeNull();
    });

    test("doesn't connect off the artifact", async () => {
        vi.stubGlobal("claude", undefined);

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when the page may not use it", async () => {
        vi.stubGlobal("claude", { use: async () => null });

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it answers from its cache", async () => {
        doc.get.mockResolvedValue(snapshot(null, { fromCache: true }));

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it refuses the read", async () => {
        doc.get.mockRejectedValue(new Error("The read was refused"));

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it takes 10 seconds to answer", async () => {
        vi.useFakeTimers();
        doc.get.mockReturnValue(new Promise(() => {}));

        const connecting = Account.connect();

        await vi.advanceTimersByTimeAsync(10_000);

        expect(await connecting).toBeNull();
    });
});

describe("a save sent to the account", () => {
    const save = { persona: ["Pixie"] };

    test("is kept in the player's document", async () => {
        const path = "data/users/player-1/p3r-companion";
        const account = await Account.connect();

        await account.write(save);

        expect(db.doc).toHaveBeenCalledWith(path);
        expect(doc.set).toHaveBeenCalledWith(save);
    });

    test("waits for the one before it", async () => {
        const account = await Account.connect();

        doc.set.mockReturnValue(new Promise(() => {}));
        account.write(save);
        account.write(save);

        await vi.waitFor(() => expect(doc.set).toHaveBeenCalledOnce());
    });

    test("is reported on the console when it's refused", async () => {
        const report = vi.spyOn(console, "error").mockImplementation(() => {});
        const account = await Account.connect();

        doc.set.mockRejectedValue(new Error("The write was refused"));
        await account.write(save);

        expect(report).toHaveBeenCalledOnce();
    });

    test("doesn't stop the next one when it's refused", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const account = await Account.connect();

        doc.set.mockRejectedValueOnce(new Error("The write was refused"));
        await account.write(save);
        await account.write(save);

        expect(doc.set).toHaveBeenCalledTimes(2);
    });
});

describe("a new game", () => {
    afterEach(() => localStorage.clear());

    test("has nothing registered, whatever the device saved", () => {
        Device.write({ persona: ["Pixie"] });

        expect(new Game().compendium.registered).toEqual([]);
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
        const save = { owned_dlc: ["p5r-1"] };

        Device.write(save);

        const { dlc } = await Game.load();

        expect(dlc.ids).toEqual(save.owned_dlc);
    });

    test("stay saved when a Persona is registered", async () => {
        const save = { owned_dlc: ["p5r-1"] };

        Device.write(save);

        const { compendium } = await Game.load();

        compendium.register(fixture.pixie);

        expect(Device.read().owned_dlc).toEqual(save.owned_dlc);
    });

    test("save an added pack to the device", async () => {
        const pack = dlcPackWithId("p5r-1");
        const { dlc } = await Game.load();

        dlc.add(pack);

        expect(Device.read().owned_dlc).toEqual([pack.id]);
    });
});

describe("showing bond rewards in the game", () => {
    afterEach(() => localStorage.clear());

    test("is off in a save made before the setting", async () => {
        Device.write({ persona: ["Pixie"] });

        const game = await Game.load();

        expect(game.shouldShowBondRewards).toBe(false);
    });

    test("is on where the device saved it on", async () => {
        Device.write({ show_bond_rewards: true });

        const game = await Game.load();

        expect(game.shouldShowBondRewards).toBe(true);
    });

    test("saves to the device once switched on", async () => {
        const game = await Game.load();

        game.shouldShowBondRewards = true;

        expect(Device.read().show_bond_rewards).toBe(true);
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

describe("when the game was last saved", () => {
    afterEach(() => localStorage.clear());
    afterEach(() => vi.useRealTimers());

    test("is unknown on a device that has saved nothing", async () => {
        const game = await Game.load();

        expect(game.lastSaved).toBeUndefined();
    });

    test("is the time of the save the game loads", async () => {
        const lastNight = "2026-12-22T23:40:00.000Z";

        Device.write({ last_modified: lastNight });

        const game = await Game.load();

        expect(game.lastSaved).toBe(lastNight);
    });

    test("is the time of the game's latest save", async () => {
        const now = new Date(2026, 11, 24, 21, 41);

        vi.useFakeTimers({ now, toFake: ["Date"] });

        const game = await Game.load();

        game.compendium.register(fixture.pixie);

        expect(game.lastSaved).toBe(now.toISOString());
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
