import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Account } from "@js/core/storage.js";
import {
    FakeClaude,
    installFakeClaude,
    removeFakeClaude,
} from "./fake_claude.js";

let doc;

beforeEach(() => {
    doc = installFakeClaude().playerDoc;
});

afterEach(() => vi.useRealTimers());
afterEach(() => vi.restoreAllMocks());
afterEach(removeFakeClaude);

describe("the account", () => {
    test("connects with the save it holds", async () => {
        const save = { registered: ["Pixie"] };

        doc.stored = save;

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
        vi.stubGlobal("claude", new FakeClaude({}));

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it answers from its cache", async () => {
        doc.isAnsweringFromCache = true;

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it refuses the read", async () => {
        doc.isRefusingReads = true;

        expect(await Account.connect()).toBeNull();
    });

    test("doesn't connect when it takes 10 seconds to answer", async () => {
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
