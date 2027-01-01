const { test, expect } = require("@playwright/test");

function storeOnDevice(page, save) {
    return page.addInitScript((stored) => {
        localStorage.setItem("p3r-companion", stored);
    }, JSON.stringify(save));
}

function storeInAccount(page, save) {
    return page.addInitScript((stored) => {
        const metadata = { fromCache: false };

        const get = async () => {
            return { exists: true, data: () => stored, metadata };
        };
        const set = async (changed) => {
            stored = changed;
        };

        const db = { doc: () => ({ get, set }) };
        const user = { id: async () => "player-1" };

        window.claude = { use: async (name) => ({ db, user })[name] };
    }, save);
}

function saveFromAnotherDevice(page, save) {
    return page.evaluate(async (changed) => {
        const db = await window.claude.use("db");

        await db.doc().set(changed);
    }, save);
}

function readAccount(page) {
    return page.evaluate(async () => {
        const db = await window.claude.use("db");
        const snapshot = await db.doc().get();

        return snapshot.data();
    });
}

test.describe("a change made after another device has saved", () => {
    const save = {
        persona: ["Orpheus"],
        player_level: 8,
        last_modified: "2026-12-22T10:00:00.000Z",
    };
    const otherDeviceSave = {
        ...save,
        persona: ["Orpheus", "Jack Frost"],
        last_modified: "2026-12-22T15:00:00.000Z",
    };

    test("asks which save to load and keeps the cloud's", async ({ page }) => {
        const raiseLevel = page.getByRole("button", {
            name: "Raise your level",
        });
        const cloudSave = page.getByRole("button", { name: "Cloud save" });

        await storeInAccount(page, save);
        await page.goto("index.html#/personas/Jack Frost");
        await expect(raiseLevel).toBeVisible();

        await saveFromAnotherDevice(page, otherDeviceSave);
        await raiseLevel.click();

        await expect(cloudSave).toBeVisible();
        expect(await readAccount(page)).toEqual(otherDeviceSave);
    });

    test("is sent once the local save is picked", async ({ page }) => {
        const raiseLevel = page.getByRole("button", {
            name: "Raise your level",
        });
        const localSave = page.getByRole("button", { name: "Local save" });
        const changedSave = expect.objectContaining({
            persona: ["Orpheus"],
            player_level: 9,
        });

        await storeInAccount(page, save);
        await page.goto("index.html#/personas/Jack Frost");
        await expect(raiseLevel).toBeVisible();

        await saveFromAnotherDevice(page, otherDeviceSave);
        await raiseLevel.click();
        await localSave.click();

        await expect.poll(() => readAccount(page)).toEqual(changedSave);
    });
});

test.describe("picking the cloud save over an older local one", () => {
    test.beforeEach(async ({ page }) => {
        await storeOnDevice(page, {
            persona: ["Orpheus"],
            player_level: 8,
            last_modified: "2026-12-22T10:00:00.000Z",
        });
        await storeInAccount(page, {
            persona: ["Orpheus", "Jack Frost"],
            player_level: 8,
            last_modified: "2026-12-22T15:00:00.000Z",
        });
    });

    test("shows its Persona as registered", async ({ page }) => {
        const cloudSave = page.getByRole("button", { name: "Cloud save" });
        const registered = page.getByRole("img", {
            name: "Registered",
            exact: true,
        });

        await page.goto("index.html#/personas/Jack Frost");
        await cloudSave.click();

        await expect(registered).toBeVisible();
    });

    test("shows a Persona registered afterwards", async ({ page }) => {
        const cloudSave = page.getByRole("button", { name: "Cloud save" });
        const card = page.getByRole("button", { name: "Pixie" });
        const popup = page.getByRole("dialog");
        const registered = page.getByRole("img", {
            name: "Registered",
            exact: true,
        });

        await page.goto("index.html#/personas/Pixie");
        await cloudSave.click();
        await card.click();
        await popup.getByRole("button", { name: "Register" }).click();

        await expect(registered).toBeVisible();
    });
});
