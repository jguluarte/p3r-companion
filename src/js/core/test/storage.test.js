import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { dlcWithId } from "@js/dlc/dlc.js";
import * as fixture from "@js/persona/test/fixtures.js";
import {
    stayAwake,
    buyTakoyaki,
    multiAnswerActivity,
} from "@js/schedule/test/fixtures.js";
import { Device, Account, SaveFile } from "@js/core/storage.svelte.js";

const snapshot = (data, metadata = { fromCache: false }) => {
    return { exists: data !== null, data: () => data, metadata };
};

const device = new Device();

const [answer] = multiAnswerActivity.answers;

let db, doc;

const runOnTheArtifact = () => {
    let stored = null;

    const get = async () => snapshot(stored);
    const set = async (save) => {
        stored = Object.freeze({ ...save });
    };

    doc = { get: vi.fn(get), set: vi.fn(set) };
    db = { doc: vi.fn(() => doc) };

    const user = { id: async () => "player-1" };
    const use = async (name) => ({ db, user })[name];

    vi.stubGlobal("claude", { use });
};

afterEach(() => vi.useRealTimers());
afterEach(() => vi.restoreAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("a save stored under its earlier field names", () => {
    afterEach(() => localStorage.clear());

    test("is read as persona, log and last_modified", () => {
        const lastNight = "2026-12-22T23:40:00.000Z";

        device.write({
            registered: ["Pixie"],
            completed: [stayAwake.id],
            savedAt: lastNight,
        });

        expect(device.read()).toEqual({
            persona: ["Pixie"],
            log: [stayAwake.id],
            given_answers: [],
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

        device.write(save);

        expect(device.read()).toEqual({
            ...save,
            given_answers: [],
            owned_dlc: [],
        });
    });
});

describe("the account", () => {
    beforeEach(runOnTheArtifact);

    test("connects with the save it holds", async () => {
        const save = {
            persona: ["Pixie"],
            log: [],
            given_answers: [],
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

    beforeEach(runOnTheArtifact);

    test("is kept in the player's document", async () => {
        const path = "data/users/player-1/p3r-companion";
        const account = await Account.connect();

        await account.write(save);

        expect(db.doc).toHaveBeenCalledWith(path);
        expect(doc.set).toHaveBeenCalledWith(save);
    });
});

describe("a new save file", () => {
    test("keeps a registered Persona off the device", () => {
        const { compendium } = new SaveFile();

        compendium.register(fixture.pixie);

        expect(device.read()).toBeNull();
    });
});

describe("the save file's compendium", () => {
    afterEach(() => localStorage.clear());

    test("starts with Orpheus on a device that has saved nothing", async () => {
        const { compendium } = await SaveFile.load();

        expect(compendium.personas).toEqual(["Orpheus"]);
    });

    test("holds the Personas the device saved", async () => {
        const save = { persona: ["Pixie"] };

        localStorage.setItem("p3r-companion", JSON.stringify(save));

        const { compendium } = await SaveFile.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("saves a registered Persona to the device", async () => {
        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);

        const saved = JSON.parse(localStorage.getItem("p3r-companion"));

        expect(saved.persona).toEqual(["Orpheus", "Pixie"]);
    });

    test("keeps a registered Persona on the next load", async () => {
        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);

        const reloaded = await SaveFile.load();

        expect(reloaded.compendium.has(fixture.pixie)).toBe(true);
    });

    test("leaves out an unregistered Persona on the next load", async () => {
        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);
        compendium.unregister(fixture.pixie);

        const reloaded = await SaveFile.load();

        expect(reloaded.compendium.has(fixture.pixie)).toBe(false);
    });
});

describe("the save file's activities", () => {
    afterEach(() => localStorage.clear());

    test("are none in a save holding only registered Personas", async () => {
        device.write({ persona: ["Pixie"] });

        const { activities } = await SaveFile.load();

        expect(activities.ids).toEqual([]);
    });

    test("save a completed activity to the device", async () => {
        const { activities } = await SaveFile.load();

        activities.complete(stayAwake);

        expect(device.read().log).toEqual([stayAwake.id]);
    });

    test("keep a completed activity on the next load", async () => {
        const { activities } = await SaveFile.load();

        activities.complete(stayAwake);

        const reloaded = await SaveFile.load();

        expect(reloaded.activities.isCompleted(stayAwake)).toBe(true);
    });

    test("leave out an incomplete activity on the next load", async () => {
        const { activities } = await SaveFile.load();

        activities.complete(stayAwake);
        activities.uncomplete(stayAwake);

        const reloaded = await SaveFile.load();

        expect(reloaded.activities.isCompleted(stayAwake)).toBe(false);
    });
});

describe("the save file's given answers", () => {
    afterEach(() => localStorage.clear());

    test("are none in a save made before them", async () => {
        device.write({ persona: ["Pixie"] });

        const { answers } = await SaveFile.load();

        expect(answers.ids).toEqual([]);
    });

    test("save a given answer to the device", async () => {
        const { answers } = await SaveFile.load();

        answers.give(answer);

        expect(device.read().given_answers).toEqual([answer.id]);
    });

    test("keep a given answer on the next load", async () => {
        const { answers } = await SaveFile.load();

        answers.give(answer);

        const reloaded = await SaveFile.load();

        expect(reloaded.answers.isGiven(answer)).toBe(true);
    });

    test("leave out an ungiven answer on the next load", async () => {
        const { answers } = await SaveFile.load();

        answers.give(answer);
        answers.ungive(answer);

        const reloaded = await SaveFile.load();

        expect(reloaded.answers.isGiven(answer)).toBe(false);
    });
});

describe("the save file's owned DLC", () => {
    afterEach(() => localStorage.clear());

    test("hold the DLC the device saved", async () => {
        const save = { owned_dlc: ["p5r-1"] };

        device.write(save);

        const { dlc } = await SaveFile.load();

        expect(dlc.ids).toEqual(save.owned_dlc);
    });

    test("stay saved when a Persona is registered", async () => {
        const save = { owned_dlc: ["p5r-1"] };

        device.write(save);

        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);

        expect(device.read().owned_dlc).toEqual(save.owned_dlc);
    });

    test("save an added DLC to the device", async () => {
        const added = dlcWithId("p5r-1");
        const { dlc } = await SaveFile.load();

        dlc.add(added);

        expect(device.read().owned_dlc).toEqual([added.id]);
    });

    test("save all owned to the device", async () => {
        const { dlc } = await SaveFile.load();

        dlc.hasAll = true;

        expect(device.read().has_all_dlc).toBe(true);
    });
});

describe("showing completed activities in the save file", () => {
    afterEach(() => localStorage.clear());

    test("is off in a save made before the setting", async () => {
        device.write({ persona: ["Pixie"] });

        const { settings } = await SaveFile.load();

        expect(settings.shouldShowCompleted).toBe(false);
    });

    test("is on where the device saved it on", async () => {
        device.write({ show_completed: true });

        const { settings } = await SaveFile.load();

        expect(settings.shouldShowCompleted).toBe(true);
    });

    test("saves to the device once switched on", async () => {
        const { settings } = await SaveFile.load();

        settings.shouldShowCompleted = true;

        expect(device.read().show_completed).toBe(true);
    });
});

describe("the player level in the save file", () => {
    afterEach(() => localStorage.clear());

    test("is 1 on a device that has saved nothing", async () => {
        const { player } = await SaveFile.load();

        expect(player.level).toBe(1);
    });

    test("is 1 in a save without a level", async () => {
        device.write({ persona: ["Pixie"] });

        const { player } = await SaveFile.load();

        expect(player.level).toBe(1);
    });

    test("is 1 in a save whose level is null", async () => {
        device.write({ player_level: null });

        const { player } = await SaveFile.load();

        expect(player.level).toBe(1);
    });

    test("is the level the device saved", async () => {
        device.write({ player_level: 7 });

        const { player } = await SaveFile.load();

        expect(player.level).toBe(7);
    });

    test("saves to the device once set", async () => {
        const { player } = await SaveFile.load();

        player.level = 7;

        expect(device.read().player_level).toBe(7);
    });
});

describe("showing DLC Personas in the save file", () => {
    afterEach(() => localStorage.clear());

    test("is off in a save made before the setting", async () => {
        device.write({ persona: ["Pixie"] });

        const { settings } = await SaveFile.load();

        expect(settings.spoilers.shouldShowDLCPersonas).toBe(false);
    });

    test("is on where the device saved it on", async () => {
        device.write({ show_dlc_personas: true });

        const { settings } = await SaveFile.load();

        expect(settings.spoilers.shouldShowDLCPersonas).toBe(true);
    });

    test("stays off while showing all is on", async () => {
        device.write({ show_all: true });

        const { settings } = await SaveFile.load();

        expect(settings.spoilers.shouldShowDLCPersonas).toBe(false);
    });

    test("saves to the device once switched on", async () => {
        const { settings } = await SaveFile.load();

        settings.spoilers.shouldShowDLCPersonas = true;

        expect(device.read().show_dlc_personas).toBe(true);
    });
});

describe("the spoiler settings in the save file", () => {
    afterEach(() => localStorage.clear());

    describe("showing all", () => {
        test("is off in a save made before the setting", async () => {
            device.write({ persona: ["Pixie"] });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAll).toBe(false);
        });

        test("is on where the device saved it on", async () => {
            device.write({ show_all: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAll).toBe(true);
        });

        test("saves to the device once switched on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAll = true;

            expect(device.read().show_all).toBe(true);
        });
    });

    describe("showing all Personas", () => {
        test("is off in a save made before the setting", async () => {
            device.write({ persona: ["Pixie"] });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllPersonas).toBe(false);
        });

        test("is on where the device saved it on", async () => {
            device.write({ show_all_personas: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllPersonas).toBe(true);
        });

        test("is on while showing all is on", async () => {
            device.write({ show_all: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllPersonas).toBe(true);
        });

        test("saves to the device once switched on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAllPersonas = true;

            expect(device.read().show_all_personas).toBe(true);
        });

        test("saves its own switch while showing all is on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAll = true;

            expect(device.read().show_all_personas).toBe(false);
        });
    });

    describe("showing all Social Bonds", () => {
        test("is off in a save made before the setting", async () => {
            device.write({ persona: ["Pixie"] });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllSocial).toBe(false);
        });

        test("is on where the device saved it on", async () => {
            device.write({ show_all_social: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllSocial).toBe(true);
        });

        test("is on while showing all is on", async () => {
            device.write({ show_all: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowAllSocial).toBe(true);
        });

        test("saves to the device once switched on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAllSocial = true;

            expect(device.read().show_all_social).toBe(true);
        });

        test("saves its own switch while showing all is on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAll = true;

            expect(device.read().show_all_social).toBe(false);
        });
    });

    describe("showing rank 10 Social Bond rewards", () => {
        test("is off in a save made before the setting", async () => {
            device.write({ persona: ["Pixie"] });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowBondRewards).toBe(false);
        });

        test("is on where the device saved it on", async () => {
            device.write({ show_bond_rewards: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowBondRewards).toBe(true);
        });

        test("is on while showing all is on", async () => {
            device.write({ show_all: true });

            const { settings } = await SaveFile.load();

            expect(settings.spoilers.shouldShowBondRewards).toBe(true);
        });

        test("saves to the device once switched on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowBondRewards = true;

            expect(device.read().show_bond_rewards).toBe(true);
        });

        test("saves its own switch while showing all is on", async () => {
            const { settings } = await SaveFile.load();

            settings.spoilers.shouldShowAll = true;

            expect(device.read().show_bond_rewards).toBe(false);
        });
    });
});

describe("a save written to the device", () => {
    afterEach(() => localStorage.clear());

    test("records when it was made", async () => {
        const now = new Date(2026, 11, 22, 23, 40);

        vi.useFakeTimers({ now, toFake: ["Date"] });

        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);

        expect(device.read().last_modified).toBe(now.toISOString());
    });
});

describe("when the save file was last saved", () => {
    afterEach(() => localStorage.clear());

    test("is unknown on a device that has saved nothing", async () => {
        const saveFile = await SaveFile.load();

        expect(saveFile.lastSaved).toBeUndefined();
    });

    test("is the time of the save it loads", async () => {
        const lastNight = "2026-12-22T23:40:00.000Z";

        device.write({ last_modified: lastNight });

        const saveFile = await SaveFile.load();

        expect(saveFile.lastSaved).toBe(lastNight);
    });

    test("is the time of its latest save", async () => {
        const now = new Date(2026, 11, 24, 21, 41);

        vi.useFakeTimers({ now, toFake: ["Date"] });

        const saveFile = await SaveFile.load();

        saveFile.compendium.register(fixture.pixie);

        expect(saveFile.lastSaved).toBe(now.toISOString());
    });
});

describe("a save file with no account", () => {
    afterEach(() => localStorage.clear());

    test("loads the save the device holds", async () => {
        device.write({ persona: ["Pixie"] });

        const { compendium } = await SaveFile.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });
});

describe("the save file with an account", () => {
    const deviceSave = {
        persona: ["Jack Frost"],
        log: [],
        given_answers: [],
        owned_dlc: [],
        last_modified: "2026-12-22T23:40:00.000Z",
    };
    const accountSave = {
        ...deviceSave,
        persona: ["Pixie"],
        last_modified: "2026-12-21T09:10:00.000Z",
    };
    const laterSave = {
        ...accountSave,
        last_modified: "2026-12-22T23:40:00.000Z",
    };

    const connectAccount = (saved) => {
        const read = async () => saved;
        const account = { saved, read, write: vi.fn() };

        vi.spyOn(Account, "connect").mockResolvedValue(account);

        return account;
    };

    const flushPromises = () => new Promise((resolve) => setTimeout(resolve));

    afterEach(() => localStorage.clear());

    test("saves a registered Persona to the account", async () => {
        const account = connectAccount(null);
        const { compendium } = await SaveFile.load();
        const persona = ["Orpheus", "Pixie"];
        const save = expect.objectContaining({ persona });

        compendium.register(fixture.pixie);
        await flushPromises();

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("saves a completed activity to the account", async () => {
        const account = connectAccount(null);
        const { activities } = await SaveFile.load();
        const save = expect.objectContaining({ log: [buyTakoyaki.id] });

        activities.complete(buyTakoyaki);
        await flushPromises();

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("saves a given answer to the account", async () => {
        const account = connectAccount(null);
        const { answers } = await SaveFile.load();
        const save = expect.objectContaining({ given_answers: [answer.id] });

        answers.give(answer);
        await flushPromises();

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("loads saves that differ only in when they were made", async () => {
        connectAccount(accountSave);

        device.write(laterSave);
        const { compendium, conflict } = await SaveFile.load();

        expect(conflict).toBeNull();
        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("writes neither save when they were made together", async () => {
        const account = connectAccount(deviceSave);

        device.write(deviceSave);
        await SaveFile.load();
        await flushPromises();

        expect(device.read()).toMatchObject(deviceSave);
        expect(account.write).not.toHaveBeenCalled();
    });

    test("writes nothing when neither holds a save", async () => {
        const account = connectAccount(null);

        await SaveFile.load();
        await flushPromises();

        expect(device.read()).toBeNull();
        expect(account.write).not.toHaveBeenCalled();
    });

    test("sends the device's save to an account that holds none", async () => {
        const account = connectAccount(null);

        device.write(deviceSave);
        await SaveFile.load();
        await flushPromises();

        expect(account.write).toHaveBeenCalledWith(deviceSave);
    });

    test("loads the account's save on a device that has never saved", async () => {
        connectAccount(accountSave);

        const { compendium } = await SaveFile.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("writes the account's save to a device that has never saved", async () => {
        connectAccount(accountSave);

        await SaveFile.load();

        expect(device.read()).toEqual({
            ...accountSave,
            refresh_timestamp: accountSave.last_modified,
        });
    });

    test("holds both saves in a conflict when they differ", async () => {
        connectAccount(accountSave);

        device.write(deviceSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(deviceSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("holds both saves when completed activities differ", async () => {
        const changedSave = { ...laterSave, log: [buyTakoyaki.id] };

        connectAccount(accountSave);

        device.write(changedSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(changedSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("holds both saves when given answers differ", async () => {
        const changedSave = { ...laterSave, given_answers: [answer.id] };

        connectAccount(accountSave);

        device.write(changedSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(changedSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("holds both saves when owned DLC differs", async () => {
        const changedSave = { ...laterSave, owned_dlc: ["p5r-1"] };

        connectAccount(accountSave);

        device.write(changedSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(changedSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("holds both saves when all owned DLC differs", async () => {
        const changedSave = { ...laterSave, has_all_dlc: true };

        connectAccount(accountSave);

        device.write(changedSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(changedSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("holds both saves when the player's level differs", async () => {
        const changedSave = { ...laterSave, player_level: 7 };

        connectAccount(accountSave);

        device.write(changedSave);
        const { conflict } = await SaveFile.load();

        expect(conflict.local).toEqual(changedSave);
        expect(conflict.cloud).toEqual(accountSave);
    });

    test("loads a save without all owned DLC as one with it off", async () => {
        const saveWithAllDLCOff = { ...laterSave, has_all_dlc: false };

        connectAccount(accountSave);

        device.write(saveWithAllDLCOff);
        const { conflict } = await SaveFile.load();

        expect(conflict).toBeNull();
    });

    test("loads a save without a level as one at level 1", async () => {
        const saveAtLevel1 = { ...laterSave, player_level: 1 };

        connectAccount(accountSave);

        device.write(saveAtLevel1);
        const { conflict } = await SaveFile.load();

        expect(conflict).toBeNull();
    });

    test("loads a save whose level is null as one at level 1", async () => {
        const saveAtLevel1 = { ...laterSave, player_level: 1 };

        connectAccount({ ...accountSave, player_level: null });

        device.write(saveAtLevel1);
        const { conflict } = await SaveFile.load();

        expect(conflict).toBeNull();
    });

    test("writes neither save while they differ", async () => {
        const account = connectAccount(accountSave);

        device.write(deviceSave);
        await SaveFile.load();
        await flushPromises();

        expect(device.read()).toEqual(deviceSave);
        expect(account.write).not.toHaveBeenCalled();
    });

    test("sends nothing to an account whose save differs", async () => {
        const account = connectAccount(accountSave);

        device.write(deviceSave);
        const { compendium } = await SaveFile.load();

        compendium.register(fixture.pixie);
        await flushPromises();

        expect(account.write).not.toHaveBeenCalled();
    });

    test("sends nothing when only completed activities differ", async () => {
        const account = connectAccount(accountSave);

        device.write({ ...laterSave, log: [buyTakoyaki.id] });
        const { activities } = await SaveFile.load();

        activities.complete(stayAwake);
        await flushPromises();

        expect(account.write).not.toHaveBeenCalled();
    });

    test("loads the account's newer settings when only they differ", async () => {
        const changedSave = {
            ...deviceSave,
            show_completed: true,
            last_modified: "2026-12-24T09:10:00.000Z",
        };

        connectAccount(changedSave);

        device.write(deviceSave);
        const { settings, conflict } = await SaveFile.load();

        expect(conflict).toBeNull();
        expect(settings.shouldShowCompleted).toBe(true);
        expect(device.read()).toMatchObject(changedSave);
    });

    test("loads the device's newer settings when only they differ", async () => {
        const changedSave = { ...laterSave, show_completed: true };
        const account = connectAccount(accountSave);
        const save = expect.objectContaining(changedSave);

        device.write(changedSave);
        const { settings, conflict } = await SaveFile.load();

        await flushPromises();

        expect(conflict).toBeNull();
        expect(settings.shouldShowCompleted).toBe(true);
        expect(account.write).toHaveBeenCalledWith(save);
    });
});

describe("a page left open", () => {
    const loadedSave = {
        persona: ["Pixie"],
        log: [],
        given_answers: [],
        owned_dlc: [],
        player_level: 1,
        last_modified: "2026-12-22T23:40:00.000Z",
    };
    const otherDeviceSave = {
        ...loadedSave,
        persona: ["Pixie", "Jack Frost"],
        last_modified: "2026-12-23T08:05:00.000Z",
        refresh_timestamp: loadedSave.last_modified,
    };

    const readAccount = async () => (await doc.get()).data();

    const waitForLevelInAccount = (level) => {
        return vi.waitFor(async () => {
            expect((await readAccount()).player_level).toBe(level);
        });
    };

    const waitUntilSent = ({ lastSaved }) => {
        return vi.waitFor(() => {
            expect(device.read().refresh_timestamp).toBe(lastSaved);
        });
    };

    const waitForConflict = (saveFile) => {
        return vi.waitFor(() => expect(saveFile.conflict).not.toBeNull());
    };

    beforeEach(runOnTheArtifact);
    beforeEach(() => doc.set(loadedSave));
    afterEach(() => localStorage.clear());

    test("sends its changes without asking", async () => {
        const saveFile = await SaveFile.load();

        saveFile.player.level = 2;
        await waitForLevelInAccount(2);
        saveFile.player.level = 3;
        await waitForLevelInAccount(3);

        expect(device.read().player_level).toBe(3);
        expect(saveFile.conflict).toBeNull();
    });

    test("sends its change when another device made the same one", async () => {
        const saveFile = await SaveFile.load();

        await doc.set({
            ...loadedSave,
            player_level: 2,
            last_modified: "2026-12-23T08:05:00.000Z",
        });
        saveFile.player.level = 2;
        await waitUntilSent(saveFile);

        expect(saveFile.conflict).toBeNull();
    });

    test("leaves another device's save in the account", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherDeviceSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);

        expect(await readAccount()).toEqual(otherDeviceSave);
        expect(device.read().player_level).toBe(2);
        expect(saveFile.conflict.local).toEqual(device.read());
        expect(saveFile.conflict.cloud).toEqual(otherDeviceSave);
    });

    test("sends none of several changes and asks with the latest", async () => {
        const saveFile = await SaveFile.load();
        const firstRead = Promise.withResolvers();

        await doc.set(otherDeviceSave);
        doc.get.mockClear();
        doc.get.mockReturnValueOnce(firstRead.promise);

        saveFile.player.level = 2;
        await vi.waitFor(() => expect(doc.get).toHaveBeenCalledOnce());
        saveFile.player.level = 3;
        firstRead.resolve(snapshot(otherDeviceSave));
        await waitForConflict(saveFile);

        expect(saveFile.conflict.local.player_level).toBe(3);
        expect(await readAccount()).toEqual(otherDeviceSave);
    });

    test("writes the picked save to both", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherDeviceSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);

        const { local } = saveFile.conflict;
        const { persona, player_level, last_modified } = local;
        const pickedSave = { persona, player_level, last_modified };

        saveFile.resolve(local);
        await SaveFile.load();
        await waitForLevelInAccount(2);

        expect(await readAccount()).toMatchObject(pickedSave);
        expect(device.read()).toMatchObject(pickedSave);
    });

    test("keeps a change made after it asked in the local save", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherDeviceSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);

        saveFile.player.level = 3;
        saveFile.resolve(saveFile.conflict.local);

        expect(device.read().player_level).toBe(3);

        await SaveFile.load();
        await waitForLevelInAccount(3);
    });

    test("writes a picked cloud save to the device", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherDeviceSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);
        saveFile.resolve(saveFile.conflict.cloud);

        expect(device.read()).toEqual({
            ...otherDeviceSave,
            refresh_timestamp: otherDeviceSave.last_modified,
        });
    });

    test("sends the first and the last of a burst of changes", async () => {
        const { player } = await SaveFile.load();
        const firstWrite = Promise.withResolvers();
        const store = doc.set.getMockImplementation();

        doc.set.mockClear();
        doc.set.mockImplementationOnce(async (save) => {
            await firstWrite.promise;
            await store(save);
        });

        player.level = 2;
        await vi.waitFor(() => expect(doc.set).toHaveBeenCalledOnce());
        player.level = 3;
        player.level = 4;
        firstWrite.resolve();
        await waitForLevelInAccount(4);

        const levels = doc.set.mock.calls.map(([save]) => save.player_level);

        expect(levels).toEqual([2, 4]);
    });

    describe("and then reloaded", () => {
        const tenMinutesLater = new Date("2026-12-23T08:15:00.000Z");

        beforeEach(() => {
            vi.useFakeTimers({ now: tenMinutesLater, toFake: ["Date"] });
            vi.spyOn(console, "error").mockImplementation(() => {});
        });

        test("loads the cloud's save when only that changed", async () => {
            const earlierSave = {
                ...otherDeviceSave,
                last_modified: "2026-12-22T20:00:00.000Z",
            };

            await SaveFile.load();
            await doc.set(earlierSave);

            const { compendium, conflict } = await SaveFile.load();

            expect(conflict).toBeNull();
            expect(compendium.has(fixture.jackFrost)).toBe(true);
            expect(device.read()).toEqual({
                ...earlierSave,
                refresh_timestamp: earlierSave.last_modified,
            });
        });

        test("loads another device's save made after its own", async () => {
            const saveFile = await SaveFile.load();
            const laterSave = {
                ...otherDeviceSave,
                last_modified: "2026-12-23T08:20:00.000Z",
            };

            saveFile.player.level = 2;
            await waitUntilSent(saveFile);
            await doc.set(laterSave);

            const { compendium, conflict } = await SaveFile.load();

            expect(conflict).toBeNull();
            expect(compendium.has(fixture.jackFrost)).toBe(true);
        });

        test("sends the device's save when only that changed", async () => {
            const { player } = await SaveFile.load();

            doc.set.mockRejectedValueOnce(new Error("The write was refused"));
            player.level = 2;
            await vi.waitFor(() => expect(console.error).toHaveBeenCalled());

            const { conflict } = await SaveFile.load();

            await waitForLevelInAccount(2);

            expect(conflict).toBeNull();
        });

        test("asks again when no save was picked", async () => {
            const saveFile = await SaveFile.load();

            await doc.set(otherDeviceSave);
            saveFile.player.level = 2;
            await waitForConflict(saveFile);

            const { conflict } = await SaveFile.load();

            expect(conflict.local.player_level).toBe(2);
            expect(conflict.cloud).toEqual(otherDeviceSave);
            expect(await readAccount()).toEqual(otherDeviceSave);
        });

        test("asks about a change made while it had no account", async () => {
            await SaveFile.load();

            doc.get.mockRejectedValueOnce(new Error("The read was refused"));
            const { player } = await SaveFile.load();

            player.level = 2;
            await doc.set(otherDeviceSave);

            const { conflict } = await SaveFile.load();

            expect(conflict.local.player_level).toBe(2);
            expect(conflict.cloud).toEqual(otherDeviceSave);
        });

        test("asks when another tab has saved since it opened", async () => {
            const saveFile = await SaveFile.load();
            const otherTab = await SaveFile.load();

            otherTab.compendium.register(fixture.jackFrost);
            await waitUntilSent(otherTab);
            saveFile.player.level = 2;
            await waitForConflict(saveFile);

            const { conflict } = await SaveFile.load();

            expect(conflict.local.player_level).toBe(2);
            expect(conflict.cloud.persona).toContain("Jack Frost");
        });

        test("keeps the pick when the cloud changed before it", async () => {
            const saveFile = await SaveFile.load();
            const newestSave = {
                ...otherDeviceSave,
                player_level: 5,
                last_modified: "2026-12-23T08:20:00.000Z",
            };

            await doc.set(otherDeviceSave);
            saveFile.player.level = 2;
            await waitForConflict(saveFile);

            const { local } = saveFile.conflict;

            await doc.set(newestSave);
            saveFile.resolve(local);

            const { conflict } = await SaveFile.load();

            expect(conflict.local).toEqual({
                ...local,
                refresh_timestamp: otherDeviceSave.last_modified,
            });
            expect(conflict.cloud).toEqual(newestSave);
            expect(await readAccount()).toEqual(newestSave);
        });
    });

    describe("whose write fails", () => {
        let report;

        beforeEach(() => {
            report = vi.spyOn(console, "error").mockImplementation(() => {});
        });

        const waitForFailure = () => {
            return vi.waitFor(() => expect(report).toHaveBeenCalledOnce());
        };

        test("sends it with the next change", async () => {
            const { player, compendium } = await SaveFile.load();

            doc.set.mockRejectedValueOnce(new Error("The write was refused"));
            compendium.register(fixture.jackFrost);
            await waitForFailure();

            expect(await readAccount()).toEqual(loadedSave);

            player.level = 2;
            await waitForLevelInAccount(2);

            const { persona } = await readAccount();

            expect(persona).toEqual(["Pixie", "Jack Frost"]);
        });

        test("sends nothing when the account answers from cache", async () => {
            const { player } = await SaveFile.load();
            const cached = snapshot(loadedSave, { fromCache: true });

            doc.get.mockResolvedValueOnce(cached);
            player.level = 2;
            await waitForFailure();

            expect(await readAccount()).toEqual(loadedSave);
            expect(device.read().player_level).toBe(2);
        });
    });
});
