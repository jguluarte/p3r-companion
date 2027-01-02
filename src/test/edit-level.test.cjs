const { test, expect } = require("@playwright/test");

const { reachLevel } = require("./reach-level.cjs");

test.describe("editing a registered Persona's level", () => {
    test.beforeEach(async ({ page }) => {
        const card = page.getByRole("button", { name: "Jack Frost" });
        const popup = page.getByRole("dialog");

        await page.goto("index.html");
        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await card.click();
        await popup.getByRole("button", { name: "Register" }).click();

        await page.getByRole("button", { name: "Edit" }).click();
    });

    test("saves the level typed in place of the old one", async ({ page }) => {
        const name = "Jack Frost's level";
        const level = page.locator("identity level value");

        await page.getByRole("textbox", { name }).click();
        await page.keyboard.type("30");
        await page.getByRole("button", { name: "Save" }).click();

        await expect(level).toHaveText("30");
    });

    test("is cancelled by Escape right after the gear", async ({ page }) => {
        await page.keyboard.press("Escape");

        await expect(page.getByRole("button", { name: "Edit" })).toBeVisible();
    });

    test("goes on after Escape in Settings", async ({ page }) => {
        const settings = page.getByRole("dialog", { name: "Settings" });

        await page.getByRole("button", { name: "Settings" }).click();
        await settings.getByRole("heading", { name: "Settings" }).click();
        await page.keyboard.press("Escape");

        await expect(settings).toBeHidden();
        await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
    });

    test("goes on after Escape in a confirmation", async ({ page }) => {
        const confirmation = page.getByRole("dialog", { name: "Un-register" });

        await page.getByRole("button", { name: "Un-register" }).click();
        await confirmation.getByText("Un-register Jack Frost?").click();
        await page.keyboard.press("Escape");

        await expect(confirmation).toBeHidden();
        await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
    });

    test("shows a recipe's ingredient with no draft", async ({ page }) => {
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });
        const pairs = fusion.locator("pair");
        const ingredient = pairs.getByRole("link").first();
        const level = page.locator("identity level value");

        await page.getByRole("tab", { name: "Fusion" }).click();
        await ingredient.click();

        await expect(page).not.toHaveTitle(/^Jack Frost/);
        await expect(level).toBeVisible();
    });
});
