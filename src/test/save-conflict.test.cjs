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
