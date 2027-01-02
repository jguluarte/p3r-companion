const { test, expect, devices } = require("@playwright/test");

const { reachLevel } = require("./reach-level.cjs");

test.describe("registering a Persona from the list, on a phone", () => {
    test.use({ viewport: devices["iPhone 15"].viewport });

    test.beforeEach(async ({ page }) => {
        await page.goto("index.html");
        await reachLevel(page, 99);
        await page.getByRole("link", { name: "Personas" }).tap();
    });

    test("stays on the list and keeps the Persona", async ({ page }) => {
        const name = "Jack Frost";
        const link = page.getByRole("link", { name, exact: true });
        const personas = page.locator("persona-list > persona");
        const jackFrost = personas.filter({ has: link });
        const popup = page.getByRole("dialog");
        const registered = jackFrost.getByRole("group", {
            name: "Registered",
            exact: true,
        });

        await jackFrost.getByRole("button").tap();
        await popup.getByRole("button", { name: "Register" }).tap();

        await expect(popup).toBeHidden();
        await expect(registered).toHaveCount(1);
        await expect(page).toHaveTitle(/^Personas/);

        await page.reload();

        await expect(registered).toHaveCount(1);
    });

    test("a tap outside closes the popup and presses nothing under it", async ({
        page,
    }) => {
        const card = page.getByRole("button", { name: "Jack Frost" });
        const popup = page.getByRole("dialog");
        const social = page.getByRole("link", { name: "Social" });
        const { x, y } = await social.boundingBox();

        await card.tap();
        await expect(popup).toBeVisible();
        await page.touchscreen.tap(x + 1, y + 1);

        await expect(popup).toBeHidden();
        await expect(page).toHaveTitle(/^Personas/);
    });

    test("cancels on Escape", async ({ page }) => {
        const card = page.getByRole("button", { name: "Jack Frost" });
        const popup = page.getByRole("dialog");

        await card.press("Enter");
        await expect(popup).toBeVisible();
        await page.keyboard.press("Escape");

        await expect(popup).toBeHidden();
        await expect(card).toBeFocused();
    });

    test("leaves the list where it was scrolled", async ({ page }) => {
        const persona = page.locator("persona-list > persona").nth(40);
        const popup = page.getByRole("dialog");
        const scrollTop = () => page.evaluate(() => scrollY);

        await persona.scrollIntoViewIfNeeded();
        const scrolledTo = await scrollTop();

        await persona.getByRole("button").tap();
        await popup.getByRole("button", { name: "Register" }).tap();

        await expect(popup).toBeHidden();
        expect(await scrollTop()).toBe(scrolledTo);
    });
});
