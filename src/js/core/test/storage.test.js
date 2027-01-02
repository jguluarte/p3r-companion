import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { dlcWithId } from "@js/dlc/dlc.js";
import * as fixture from "@js/persona/test/fixtures.js";
import {
    stayAwake,
    buyTakoyaki,
    multiAnswerActivity,
} from "@js/schedule/test/fixtures.js";
import { Save } from "@js/core/schema.js";
import { Device, Account, SaveFile } from "@js/core/storage.svelte.js";

const snapshot = (data, metadata = { fromCache: false }) => {
    return { exists: data !== null, data: () => data, metadata };
};

const device = new Device();

const [answer] = multiAnswerActivity.answers;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve));

let db, doc, sendNewSaveEvent;

const runOnTheArtifact = () => {
    let stored = null;

    const listeners = [];

    const get = async () => snapshot(stored);
    const set = async (save) => {
        stored = Object.freeze({ ...save });
    };
    const onSnapshot = (next) => {
        listeners.push(next);
        next(snapshot(stored));
    };

    sendNewSaveEvent = (metadata) => {
        listeners.forEach((next) => next(snapshot(stored, metadata)));
    };

    doc = { get: vi.fn(get), set: vi.fn(set), onSnapshot };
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

        expect(device.read()).toMatchObject({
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

        expect(device.read()).toMatchObject({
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

        expect(account.saved).toMatchObject(save);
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

    const connectAccount = (save) => {
        const saved = save ? Save.parse(save) : null;
        const read = async () => saved;
        const account = { saved, read, write: vi.fn(), onChange: vi.fn() };

        vi.spyOn(Account, "connect").mockResolvedValue(account);

        return account;
    };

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

    test("writes neither save when they were made together", async () => {
        const account = connectAccount(deviceSave);

        device.write({ ...deviceSave, last_cloud_save: deviceSave });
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
        const save = expect.objectContaining(deviceSave);

        device.write(deviceSave);
        await SaveFile.load();
        await flushPromises();

        expect(account.write).toHaveBeenCalledWith(save);
    });

    test("loads the account's save on a device that has never saved", async () => {
        connectAccount(accountSave);

        const { compendium } = await SaveFile.load();

        expect(compendium.has(fixture.pixie)).toBe(true);
    });

    test("writes the account's save to a device that has never saved", async () => {
        connectAccount(accountSave);

        await SaveFile.load();

        expect(device.read()).toMatchObject(accountSave);
    });

    describe("on a device with no last cloud save", () => {
        test("keeps everything when it holds a refresh_timestamp", async () => {
            connectAccount(accountSave);

            device.write({
                ...deviceSave,
                refresh_timestamp: accountSave.last_modified,
            });
            const { compendium, conflict } = await SaveFile.load();

            expect(compendium.personas).toEqual(["Jack Frost", "Pixie"]);
            expect(conflict).toBeNull();
            expect(device.read().last_cloud_save).toMatchObject(accountSave);
        });

        test("takes the cloud's settings", async () => {
            connectAccount({ ...accountSave, show_completed: true });

            device.write({ ...deviceSave, show_all: true });
            const { settings } = await SaveFile.load();

            expect(settings.shouldShowCompleted).toBe(true);
            expect(settings.spoilers.shouldShowAll).toBe(false);
        });

        test("holds both saves when the levels differ", async () => {
            connectAccount({ ...accountSave, player_level: 5 });

            device.write({ ...deviceSave, player_level: 2 });
            const { conflict } = await SaveFile.load();

            expect(conflict.local.player_level).toBe(2);
            expect(conflict.cloud.player_level).toBe(5);
        });
    });
});

describe("a page open before its account holds a save", () => {
    beforeEach(runOnTheArtifact);
    afterEach(() => localStorage.clear());

    test("takes the first one another device sends", async () => {
        const saveFile = await SaveFile.load();

        await doc.set({ persona: ["Orpheus", "Pixie"], player_level: 5 });
        sendNewSaveEvent();
        await flushPromises();

        expect(saveFile.compendium.has(fixture.pixie)).toBe(true);
        expect(saveFile.player.level).toBe(5);
        expect(saveFile.conflict).toBeNull();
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
    };
    const otherLevelSave = { ...otherDeviceSave, player_level: 5 };

    const readAccount = async () => (await doc.get()).data();

    const waitForLevelInAccount = (level) => {
        return vi.waitFor(async () => {
            expect((await readAccount()).player_level).toBe(level);
        });
    };

    const waitUntilSent = ({ lastSaved }) => {
        return vi.waitFor(() => {
            const { last_cloud_save } = device.read();

            expect(last_cloud_save.last_modified).toBe(lastSaved);
        });
    };

    const waitForConflict = (saveFile) => {
        return vi.waitFor(() => expect(saveFile.conflict).not.toBeNull());
    };

    beforeEach(runOnTheArtifact);
    beforeEach(() => doc.set(loadedSave));
    afterEach(() => localStorage.clear());

    test("reads once and sends nothing as it loads", async () => {
        doc.set.mockClear();

        await SaveFile.load();
        await flushPromises();

        expect(doc.get).toHaveBeenCalledOnce();
        expect(doc.set).not.toHaveBeenCalled();
    });

    test("sends its changes without asking", async () => {
        const saveFile = await SaveFile.load();

        saveFile.player.level = 2;
        await waitForLevelInAccount(2);
        saveFile.player.level = 3;
        await waitForLevelInAccount(3);

        expect(device.read().player_level).toBe(3);
        expect(saveFile.conflict).toBeNull();
    });

    test("keeps the last cloud save on the device alone", async () => {
        await doc.set({ ...otherDeviceSave, last_cloud_save: loadedSave });

        const saveFile = await SaveFile.load();
        const readDevice = () => {
            return JSON.parse(localStorage.getItem("p3r-companion"));
        };

        expect(readDevice().last_cloud_save).toMatchObject(otherDeviceSave);
        expect(readDevice().last_cloud_save).not.toHaveProperty(
            "last_cloud_save",
        );

        saveFile.player.level = 2;
        await waitUntilSent(saveFile);

        expect(await readAccount()).not.toHaveProperty("last_cloud_save");
        expect(readDevice().last_cloud_save).toEqual(await readAccount());
    });

    test("merges another device's save with its change", async () => {
        const saveFile = await SaveFile.load();
        const settings = {
            show_completed: true,
            show_all: true,
            show_all_personas: true,
            show_all_social: true,
            show_bond_rewards: true,
            show_dlc_personas: true,
        };
        const changes = {
            player_level: 5,
            log: [stayAwake.id],
            given_answers: [answer.id],
            owned_dlc: ["p5r-1"],
            has_all_dlc: true,
            ...settings,
        };

        await doc.set({ ...otherDeviceSave, ...changes });
        saveFile.compendium.register(fixture.arsene);
        await vi.waitFor(async () => {
            expect((await readAccount()).persona).toContain("Arsene");
        });

        const persona = ["Pixie", "Arsene", "Jack Frost"];

        expect(await readAccount()).toMatchObject({ ...changes, persona });
        expect(device.read()).toMatchObject({ ...changes, persona });
        expect(saveFile.player.level).toBe(5);
        expect(saveFile.settings.saved).toEqual(settings);
    });

    test("keeps a setting changed only on this device", async () => {
        const { settings } = await SaveFile.load();

        await doc.set(otherDeviceSave);
        doc.set.mockClear();
        settings.shouldShowCompleted = true;
        await vi.waitFor(() => expect(doc.set).toHaveBeenCalled());

        expect(settings.shouldShowCompleted).toBe(true);
        expect((await readAccount()).show_completed).toBe(true);
    });

    test("merges a change made while the account is read", async () => {
        const { player, activities } = await SaveFile.load();
        const firstRead = Promise.withResolvers();

        await doc.set(otherDeviceSave);
        doc.get.mockClear();
        doc.get.mockReturnValueOnce(firstRead.promise);

        player.level = 2;
        await vi.waitFor(() => expect(doc.get).toHaveBeenCalledOnce());
        activities.complete(stayAwake);
        firstRead.resolve(snapshot(otherDeviceSave));
        await waitForLevelInAccount(2);

        const { persona, log } = await readAccount();

        expect(persona).toEqual(["Pixie", "Jack Frost"]);
        expect(log).toEqual([stayAwake.id]);
    });

    test("asks and sends nothing when both changed the level", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherLevelSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);

        expect(await readAccount()).toEqual(otherLevelSave);
        expect(device.read().player_level).toBe(2);
        expect(saveFile.conflict.local).toEqual(device.read());
        expect(saveFile.conflict.cloud).toMatchObject(otherLevelSave);
    });

    test("asks with a change made after it asked", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherLevelSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);
        saveFile.player.level = 3;

        expect(saveFile.conflict.local.player_level).toBe(3);
        expect(await readAccount()).toEqual(otherLevelSave);
    });

    test("doesn't ask when both made the same changes", async () => {
        const saveFile = await SaveFile.load();

        await doc.set({ ...otherLevelSave, log: [stayAwake.id] });
        doc.set.mockClear();
        saveFile.activities.complete(stayAwake);
        saveFile.player.level = 5;
        await vi.waitFor(() => expect(doc.set).toHaveBeenCalled());

        const { persona, log } = await readAccount();

        expect(persona).toEqual(["Pixie", "Jack Frost"]);
        expect(log).toEqual([stayAwake.id]);
        expect(saveFile.conflict).toBeNull();
    });

    test("sends the chosen level and both devices' changes", async () => {
        const saveFile = await SaveFile.load();

        await doc.set(otherLevelSave);
        saveFile.player.level = 2;
        await waitForConflict(saveFile);
        saveFile.resolve(2);
        await waitUntilSent(saveFile);

        const { persona, player_level } = await readAccount();

        expect(player_level).toBe(2);
        expect(persona).toEqual(["Pixie", "Jack Frost"]);
        expect(device.read()).toMatchObject(await readAccount());
        expect(saveFile.conflict).toBeNull();
    });

    describe("whose cloud level changes again before the answer", () => {
        const newestSave = {
            ...otherLevelSave,
            player_level: 7,
            last_modified: "2026-12-23T08:20:00.000Z",
        };

        let saveFile;

        beforeEach(async () => {
            saveFile = await SaveFile.load();

            await doc.set(otherLevelSave);
            saveFile.player.level = 2;
            await waitForConflict(saveFile);
            await doc.set(newestSave);
        });

        test("asks about the new one when its own is chosen", async () => {
            saveFile.resolve(2);
            await waitForConflict(saveFile);

            expect(saveFile.conflict.local.player_level).toBe(2);
            expect(saveFile.conflict.cloud.player_level).toBe(7);
            expect(await readAccount()).toEqual(newestSave);
        });

        test("keeps asking about the first one until then", async () => {
            sendNewSaveEvent();
            await flushPromises();

            expect(saveFile.conflict.cloud.player_level).toBe(5);
            expect(await readAccount()).toEqual(newestSave);
        });

        test("takes the newer one when the cloud's is chosen", async () => {
            saveFile.resolve(5);
            await vi.waitFor(() => expect(saveFile.player.level).toBe(7));

            expect(saveFile.conflict).toBeNull();
            expect(device.read().player_level).toBe(7);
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
        beforeEach(() => {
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
            expect(device.read()).toMatchObject(earlierSave);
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

        test("asks again when no level was chosen", async () => {
            const saveFile = await SaveFile.load();

            await doc.set(otherLevelSave);
            saveFile.player.level = 2;
            await waitForConflict(saveFile);

            const { conflict } = await SaveFile.load();

            expect(conflict.local.player_level).toBe(2);
            expect(conflict.cloud).toMatchObject(otherLevelSave);
            expect(await readAccount()).toEqual(otherLevelSave);
        });

        test("merges a change made while it had no account", async () => {
            await SaveFile.load();

            doc.get.mockRejectedValueOnce(new Error("The read was refused"));
            const { player } = await SaveFile.load();

            player.level = 2;
            await doc.set(otherDeviceSave);

            const { compendium } = await SaveFile.load();

            await waitForLevelInAccount(2);

            expect(compendium.has(fixture.jackFrost)).toBe(true);
        });
    });

    describe("and closed before its save was answered", () => {
        beforeEach(() => {
            const store = doc.set.getMockImplementation();

            doc.set.mockImplementationOnce(async (save) => {
                await store(save);
                await new Promise(() => {});
            });
        });

        test("sends its latest level without asking", async () => {
            const { player } = await SaveFile.load();

            player.level = 2;
            await waitForLevelInAccount(2);
            player.level = 3;

            const { conflict } = await SaveFile.load();

            expect(conflict).toBeNull();
            await waitForLevelInAccount(3);
        });

        test("leaves out an activity undone since", async () => {
            const saveFile = await SaveFile.load();

            saveFile.activities.complete(stayAwake);
            await vi.waitFor(async () => {
                expect((await readAccount()).log).toEqual([stayAwake.id]);
            });
            saveFile.activities.uncomplete(stayAwake);

            const { activities } = await SaveFile.load();

            expect(activities.isCompleted(stayAwake)).toBe(false);
        });

        test("loads another device's level once reloaded", async () => {
            const saveFile = await SaveFile.load();

            saveFile.player.level = 2;
            await waitForLevelInAccount(2);
            await SaveFile.load();
            await doc.set(otherLevelSave);

            const { player, conflict } = await SaveFile.load();

            expect(conflict).toBeNull();
            expect(player.level).toBe(5);
        });
    });

    describe("when another device saves", () => {
        let saveFile;

        beforeEach(async () => {
            saveFile = await SaveFile.load();

            await doc.set(otherDeviceSave);
            doc.get.mockClear();
            doc.set.mockClear();
        });

        test("takes that save as it is once synced", async () => {
            saveFile.sync();
            await flushPromises();

            expect(saveFile.compendium.has(fixture.jackFrost)).toBe(true);
            expect(device.read()).toMatchObject(otherDeviceSave);
            expect(doc.set).not.toHaveBeenCalled();
        });

        test("sends a change made while that save is read", async () => {
            const firstRead = Promise.withResolvers();

            doc.get.mockReturnValueOnce(firstRead.promise);
            saveFile.sync();
            await vi.waitFor(() => expect(doc.get).toHaveBeenCalledOnce());
            saveFile.activities.complete(stayAwake);
            firstRead.resolve(snapshot(otherDeviceSave));
            await flushPromises();

            const { persona, log } = await readAccount();

            expect(persona).toEqual(["Pixie", "Jack Frost"]);
            expect(log).toEqual([stayAwake.id]);
        });

        test.each([
            { fromCache: true, hasPendingWrites: false },
            { fromCache: false, hasPendingWrites: true },
        ])("waits while the account says %o", async (metadata) => {
            sendNewSaveEvent(metadata);
            await flushPromises();

            expect(doc.get).not.toHaveBeenCalled();
        });
    });

    describe("beside another open page", () => {
        let saveFile, otherPage;

        const sendEventOnEachSave = () => {
            const store = doc.set.getMockImplementation();

            doc.set.mockImplementation(async (save) => {
                await store(save);
                setTimeout(sendNewSaveEvent);
            });
        };

        const waitForSameSave = () => {
            return vi.waitFor(() => {
                expect(saveFile.lastSaved).toBe(otherPage.lastSaved);
            });
        };

        beforeEach(async () => {
            saveFile = await SaveFile.load();
            otherPage = await SaveFile.load();

            doc.set.mockClear();
        });

        test("shows its change there and sends it once", async () => {
            sendEventOnEachSave();
            saveFile.compendium.register(fixture.jackFrost);
            await waitForSameSave();

            expect(otherPage.compendium.has(fixture.jackFrost)).toBe(true);
            expect(doc.set).toHaveBeenCalledOnce();
        });

        test("ends with both pages' changes, each sent once", async () => {
            saveFile.compendium.register(fixture.jackFrost);
            await waitUntilSent(saveFile);

            sendEventOnEachSave();
            otherPage.activities.complete(stayAwake);
            await waitForSameSave();

            expect(saveFile.activities.isCompleted(stayAwake)).toBe(true);
            expect(otherPage.compendium.has(fixture.jackFrost)).toBe(true);
            expect(doc.set).toHaveBeenCalledTimes(2);
        });
    });

    test("leaves out what it undid while another save arrived", async () => {
        const saveFile = await SaveFile.load();
        const firstWrite = Promise.withResolvers();
        const store = doc.set.getMockImplementation();

        doc.set.mockImplementationOnce(async (save) => {
            await store(save);
            await firstWrite.promise;
        });

        saveFile.activities.complete(stayAwake);
        await vi.waitFor(async () => {
            expect((await readAccount()).log).toEqual([stayAwake.id]);
        });
        saveFile.activities.uncomplete(stayAwake);

        await doc.set({ ...otherDeviceSave, log: [stayAwake.id] });
        sendNewSaveEvent();
        await flushPromises();
        firstWrite.resolve();
        await flushPromises();

        const { persona, log } = await readAccount();

        expect(persona).toEqual(["Pixie", "Jack Frost"]);
        expect(log).toEqual([]);
    });

    test("keeps what another tab has saved since it opened", async () => {
        const saveFile = await SaveFile.load();
        const otherTab = await SaveFile.load();

        otherTab.compendium.register(fixture.jackFrost);
        await waitUntilSent(otherTab);
        saveFile.player.level = 2;
        await waitForLevelInAccount(2);

        const { persona } = await readAccount();

        expect(persona).toEqual(["Pixie", "Jack Frost"]);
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

        test("sends nothing when told the account is unchanged", async () => {
            const { player } = await SaveFile.load();

            doc.set.mockClear();
            doc.set.mockRejectedValueOnce(new Error("The write was refused"));
            player.level = 2;
            await waitForFailure();
            sendNewSaveEvent();
            await flushPromises();

            expect(doc.set).toHaveBeenCalledOnce();
        });

        test("doesn't ask about it when it had reached the account", async () => {
            const saveFile = await SaveFile.load();
            const store = doc.set.getMockImplementation();

            doc.set.mockImplementationOnce(async (save) => {
                await store(save);
                throw new Error("The connection dropped");
            });
            saveFile.player.level = 2;
            await waitForFailure();
            saveFile.player.level = 3;
            await waitForLevelInAccount(3);

            expect(saveFile.conflict).toBeNull();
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
