import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Device, Account } from "@js/core/storage.js";
import { stayAwake } from "@js/schedule/test/fixtures.js";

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
            owned_packs: [],
            last_modified: lastNight,
        });
    });
});

describe("a save stored before it named owned packs", () => {
    afterEach(() => localStorage.clear());

    test("is read with none", () => {
        const save = {
            persona: ["Pixie"],
            log: [stayAwake.id],
            last_modified: "2026-12-22T23:40:00.000Z",
        };

        Device.write(save);

        expect(Device.read()).toEqual({ ...save, owned_packs: [] });
    });
});

describe("the account", () => {
    test("connects with the save it holds", async () => {
        const save = {
            persona: ["Pixie"],
            log: [],
            owned_packs: [],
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
