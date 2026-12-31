const { test, expect, devices } = require("@playwright/test");

test.describe("the menu of tabs that don't fit, on a phone", () => {
    test.use({ viewport: devices["iPhone 15"].viewport });

    let hamburger, menu;

    test.beforeEach(async ({ page }) => {
        const nav = page.getByRole("navigation", { name: "Sections" });

        hamburger = nav.getByRole("button", { name: "More sections" });
        menu = nav.getByRole("list");

        await page.goto("index.html#/party");
        await hamburger.tap();
        await expect(menu).toBeVisible();
    });

    test("closes with a tap outside", async ({ page }) => {
        await page.locator("section > header").tap();

        await expect(menu).toBeHidden();
    });

    test("closes with a tap on the hamburger", async () => {
        await hamburger.tap();

        await expect(menu).toBeHidden();
    });

    test("closes with Escape", async ({ page }) => {
        await page.keyboard.press("Escape");

        await expect(menu).toBeHidden();
    });

    test("closes on the page chosen from it", async ({ page }) => {
        await menu.getByRole("link", { name: "Skills" }).tap();

        await expect(page).toHaveTitle(/^Skills/);
        await expect(menu).toBeHidden();
    });

    test("gives the chosen page's tab the last place", async ({ page }) => {
        const nav = page.getByRole("navigation", { name: "Sections" });

        await menu.getByRole("link", { name: "Skills" }).tap();
        await expect(menu).toBeHidden();

        await expect(nav.getByRole("link").last()).toHaveText("Skills");

        await hamburger.tap();

        await expect(menu.getByRole("link")).toHaveText(["Social"]);
    });
});
