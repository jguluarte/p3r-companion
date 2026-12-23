import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Account } from "@js/core/storage.js";
import { FakeDb, FakeUser, FakeClaude } from "./fake_claude.js";

let doc;

beforeEach(() => {
    const db = new FakeDb();
    const player = "player-1";
    const user = new FakeUser(player);

    doc = db.doc(`data/users/${player}/p3r-companion`);
    vi.stubGlobal("claude", new FakeClaude({ db, user }));
});

afterEach(() => vi.useRealTimers());
afterEach(() => vi.restoreAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("the account", () => {
    test("is reached with the save it holds", async () => {
        const save = { registered: ["Pixie"] };

        doc.stored = save;

        const account = await Account.connect();

        expect(account.saved).toEqual(save);
    });

    test("is reached with no save when it holds none", async () => {
        const account = await Account.connect();

        expect(account.saved).toBeNull();
    });

    test("isn't reached off the artifact", async () => {
        vi.stubGlobal("claude", undefined);

        expect(await Account.connect()).toBeNull();
    });

    test("isn't reached when the page may not use it", async () => {
        vi.stubGlobal("claude", new FakeClaude({}));

        expect(await Account.connect()).toBeNull();
    });

    test("isn't reached when it answers from its cache", async () => {
        doc.isOffline = true;

        expect(await Account.connect()).toBeNull();
    });

    test("isn't reached when it refuses the read", async () => {
        doc.isRefusingReads = true;

        expect(await Account.connect()).toBeNull();
    });

    test("isn't reached when it takes 10 seconds to answer", async () => {
        vi.useFakeTimers();
        doc.isSlow = true;

        const connecting = Account.connect();

        await vi.advanceTimersByTimeAsync(10_000);

        expect(await connecting).toBeNull();
    });
});

describe("a save sent to the account", () => {
    const save = { registered: ["Pixie"] };

    test("is kept in the player's document", async () => {
        const account = await Account.connect();

        await account.write(save);

        expect(doc.stored).toEqual(save);
    });

    test("waits for the one before it", async () => {
        const account = await Account.connect();

        doc.isSlow = true;
        account.write(save);
        account.write(save);

        await vi.waitFor(() => expect(doc.sent).toHaveLength(1));
    });

    test("is reported on the console when it's refused", async () => {
        const report = vi.spyOn(console, "error").mockImplementation(() => {});
        const account = await Account.connect();

        doc.isRefusingWrites = true;
        await account.write(save);

        expect(report).toHaveBeenCalledOnce();
    });

    test("doesn't stop the next one when it's refused", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const account = await Account.connect();

        doc.isRefusingWrites = true;
        await account.write(save);

        doc.isRefusingWrites = false;
        await account.write(save);

        expect(doc.stored).toEqual(save);
    });
});
