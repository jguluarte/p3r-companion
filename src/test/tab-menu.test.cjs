const { test, expect, devices } = require("@playwright/test");

test.describe("the menu of tabs that don't fit, on a small phone", () => {
    test.use({ viewport: devices["iPhone SE"].viewport });

    let nav, hamburger, menu;

    test.beforeEach(async ({ page }) => {
        nav = page.getByRole("navigation", { name: "Sections" });
        hamburger = nav.getByRole("button", { name: "More sections" });
        menu = nav.getByRole("list");

        await page.goto("index.html");
        await hamburger.tap();
        await expect(menu).toBeVisible();
    });

    test("a tap outside closes it and completes no activity", async ({
        page,
    }) => {
        const activity = page.locator("activity").first();
        const checkbox = activity.getByRole("checkbox").first();
        const showCompleted = { name: "Show completed activities" };

        await checkbox.tap({ force: true });
        await expect(menu).toBeHidden();

        await page.getByRole("button", { name: "Settings" }).tap();
        await page.getByRole("switch", showCompleted).check();

        await expect(checkbox).not.toBeChecked();
    });

    test("closes with a tap on the hamburger", async () => {
        await hamburger.tap({ force: true });

        await expect(menu).toBeHidden();
    });

    test("goes back to the hamburger with Escape", async ({ page }) => {
        await page.keyboard.press("Escape");

        await expect(menu).toBeHidden();
        await expect(hamburger).toBeFocused();
    });

    test("closes on the page chosen from it", async ({ page }) => {
        await menu.getByRole("link", { name: "Skills" }).tap();

        await expect(page).toHaveTitle(/^Skills/);
        await expect(menu).toBeHidden();
    });

    test("gives the chosen page's tab the last place", async () => {
        const lastTab = nav.getByRole("link").last();

        await menu.getByRole("link", { name: "Skills" }).tap();

        await expect(menu).toBeHidden();
        await expect(lastTab).toHaveText("Skills");

        await hamburger.tap();

        await expect(menu.getByRole("link")).toHaveText(["Party", "Social"]);
    });
});
