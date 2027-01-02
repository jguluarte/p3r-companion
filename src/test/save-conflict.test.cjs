const { test, expect } = require("@playwright/test");

function storeInAccount(page, save) {
    return page.addInitScript((stored) => {
        const metadata = { fromCache: false };

        const get = async () => {
            return { exists: true, data: () => stored, metadata };
        };
        const set = async (changed) => {
            stored = changed;
        };

        const onSnapshot = () => {};

        const db = { doc: () => ({ get, set, onSnapshot }) };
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

    let level, raiseLevel;

    test.beforeEach(async ({ page }) => {
        level = page.getByRole("status", { name: "Your level" });
        raiseLevel = page.getByRole("button", { name: "Raise your level" });

        await storeInAccount(page, save);
        await page.goto("index.html#/personas/Jack Frost");
        await expect(raiseLevel).toBeVisible();
    });

    test("shows both and keeps the open tab", async ({ page }) => {
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });
        const card = page.locator("nameplate").getByRole("img");

        await page.getByRole("tab", { name: "Fusion" }).click();
        await saveFromAnotherDevice(page, otherDeviceSave);
        await raiseLevel.click();

        await expect(card).toHaveAccessibleName("Registered");
        await expect(level).toHaveText("9");
        await expect(fusion).toBeVisible();
    });

    test("asks which level when both changed it", async ({ page }) => {
        const otherLevelSave = { ...otherDeviceSave, player_level: 12 };

        await saveFromAnotherDevice(page, otherLevelSave);
        await raiseLevel.click();
        await page.getByRole("button", { name: "Level 12" }).click();

        await expect(level).toHaveText("12");
    });
});
