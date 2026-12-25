import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { TIME_OF_DAY } from "@constants";
import { Game, Conflict } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import { Persona } from "@js/persona/persona.js";
import { Timeline } from "@js/schedule/timeline.js";
import { Device, Account } from "@js/core/storage.js";
import {
    kazushi,
    april21,
    april22,
    foolRank1,
    foolRank2,
    stayAwake,
    reachLevel,
    buyTakoyaki,
} from "@js/schedule/test/fixtures.js";

describe("the game's DLC packs", () => {
    test("are every pack in dlc_packs.yaml", () => {
        const game = new Game();

        expect(game.dlcPacks).toHaveLength(3);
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

describe("a bond's rank in the game", () => {
    afterEach(() => localStorage.clear());

    test("is 0 while none of its rank-ups is completed", () => {
        const game = new Game({ bondRankUps: [foolRank1] });

        expect(game.bond("fool")).toBe(0);
    });

    test("is the rank of its highest completed rank-up", () => {
        const game = new Game({ bondRankUps: [foolRank1, foolRank2] });

        game.activities.complete(foolRank1);
        game.activities.complete(foolRank2);

        expect(game.bond("fool")).toBe(2);
    });

    test("stays when another bond's rank-up is completed", () => {
        const game = new Game({ bondRankUps: [foolRank1, kazushi] });

        game.activities.complete(foolRank1);
        game.activities.complete(kazushi);

        expect(game.bond("fool")).toBe(1);
    });

    test("is the rank reached in the save the game loads", async () => {
        Device.write({ log: [foolRank1.id] });

        const game = await Game.load({ bondRankUps: [foolRank1] });

        expect(game.bond("fool")).toBe(1);
    });

    test("is 0 for a bond the Schedule has no rank-ups for", () => {
        const game = new Game({ bondRankUps: [foolRank1] });

        expect(game.bond("chariot")).toBe(0);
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

describe("showing completed activities in the game", () => {
    afterEach(() => localStorage.clear());

    test("is off in a save made before the setting", async () => {
        Device.write({ persona: ["Pixie"] });

        const game = await Game.load();

        expect(game.shouldShowCompleted).toBe(false);
    });

    test("is on where the device saved it on", async () => {
        Device.write({ show_completed: true });

        const game = await Game.load();

        expect(game.shouldShowCompleted).toBe(true);
    });

    test("saves to the device once switched on", async () => {
        const game = await Game.load();

        game.shouldShowCompleted = true;

        expect(Device.read().show_completed).toBe(true);
    });
});

describe("the game's Personas", () => {
    const { jackFrost, arsene, blackFrostAtFool2 } = fixture;
    const personas = [jackFrost, arsene, blackFrostAtFool2];
    const bondRankUps = [foolRank1, foolRank2];

    afterEach(() => localStorage.clear());

    test("come from the Personas the game loads with", async () => {
        const game = await Game.load({ personas, bondRankUps });

        expect(game.personas).toEqual([jackFrost]);
    });

    test("are the Personas without prerequisites, in a new game", () => {
        const game = new Game({ personas, bondRankUps });

        expect(game.personas).toEqual([jackFrost]);
    });

    test("hold a pack's Personas once the pack is added", () => {
        const game = new Game({ personas, bondRankUps });

        game.dlc.add(dlcPackWithId("p5r-1"));

        expect(game.personas).toEqual([jackFrost, arsene]);
    });

    test("leave out a bond's Persona below the rank it needs", () => {
        const game = new Game({ personas, bondRankUps });

        game.activities.complete(foolRank1);

        expect(game.personas).toEqual([jackFrost]);
    });

    test("hold a bond's Persona once the bond reaches its rank", () => {
        const game = new Game({ personas, bondRankUps });

        game.activities.complete(foolRank2);

        expect(game.personas).toEqual([jackFrost, blackFrostAtFool2]);
    });
});

const blackFrostNeeding = (prerequisite) => {
    return Persona.fromYAML({ ...fixture.raw.blackFrost, prerequisite });
};

describe("the game's Personas that need an activity", () => {
    afterEach(() => localStorage.clear());

    test("leave out a Persona until its activity is completed", () => {
        const blackFrost = blackFrostNeeding({ activity: reachLevel.id });
        const game = new Game({ personas: [blackFrost] });

        expect(game.personas).toEqual([]);
    });

    test("hold a Persona once its activity is completed", () => {
        const blackFrost = blackFrostNeeding({ activity: reachLevel.id });
        const game = new Game({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([blackFrost]);
    });

    test("leave out a Persona with one of its two activities completed", () => {
        const activity = [reachLevel.id, stayAwake.id];
        const blackFrost = blackFrostNeeding({ activity });
        const game = new Game({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([]);
    });

    test("leave out a Persona below its rank, its activity completed", () => {
        const prerequisite = { activity: reachLevel.id, bonds: { fool: 2 } };
        const blackFrost = blackFrostNeeding(prerequisite);
        const game = new Game({ personas: [blackFrost] });

        game.activities.complete(reachLevel);

        expect(game.personas).toEqual([]);
    });
});

describe("a Persona's unmet prerequisites in the game", () => {
    const bondRankUps = [foolRank1, foolRank2];

    afterEach(() => localStorage.clear());

    test("name a pack not owned", () => {
        const game = new Game();

        const unmet = game.unmetPrerequisites(fixture.arsene);

        expect(unmet).toEqual({ dlc: "p5r-1" });
    });

    test("name an activity not completed", () => {
        const blackFrost = blackFrostNeeding({ activity: reachLevel.id });
        const game = new Game();

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ activity: [reachLevel.id] });
    });

    test("name both activities while one of the two is completed", () => {
        const activity = [reachLevel.id, stayAwake.id];
        const blackFrost = blackFrostNeeding({ activity });
        const game = new Game();

        game.activities.complete(reachLevel);

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ activity });
    });

    test("name a bond below the rank it needs", () => {
        const game = new Game({ bondRankUps });

        game.activities.complete(foolRank1);

        const unmet = game.unmetPrerequisites(fixture.blackFrostAtFool2);

        expect(unmet).toEqual({ bonds: { fool: 2 } });
    });

    test("leave out a met prerequisite, naming the rest", () => {
        const prerequisite = { activity: reachLevel.id, bonds: { fool: 2 } };
        const blackFrost = blackFrostNeeding(prerequisite);
        const game = new Game({ bondRankUps });

        game.activities.complete(reachLevel);

        const unmet = game.unmetPrerequisites(blackFrost);

        expect(unmet).toEqual({ bonds: { fool: 2 } });
    });

    test("are none once every prerequisite is met", () => {
        const game = new Game({ bondRankUps });

        game.activities.complete(foolRank2);

        const unmet = game.unmetPrerequisites(fixture.blackFrostAtFool2);

        expect(unmet).toEqual({});
    });
});

describe("the game's date and time of day", () => {
    const { activities: schedule } = new Timeline([april21, april22]);
    const [firstActivity] = schedule;
    const lastActivity = schedule.at(-1);

    afterEach(() => localStorage.clear());

    test("start at the first activity", () => {
        const game = new Game({ schedule });

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.afternoon);
    });

    test("move to the next activity once the first is completed", () => {
        const game = new Game({ schedule });

        game.activities.complete(firstActivity);

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.dark_hour);
    });

    test("stay on the earliest activity not completed", () => {
        const game = new Game({ schedule });

        game.activities.complete(lastActivity);

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.afternoon);
    });

    test("stay on the last activity once every one is completed", () => {
        const game = new Game({ schedule });

        schedule.forEach((activity) => game.activities.complete(activity));

        expect(game.date).toEqual(new Date(2009, 3, 22));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.evening);
    });

    test("follow the save the game loads", async () => {
        Device.write({ log: [firstActivity.id] });

        const game = await Game.load({ schedule });

        expect(game.date).toEqual(new Date(2009, 3, 21));
        expect(game.timeOfDay).toBe(TIME_OF_DAY.dark_hour);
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
