const { test, expect, devices } = require("@playwright/test");

test.describe("registering a Persona from the list, on a phone", () => {
    test.use({ viewport: devices["iPhone 15"].viewport });

    test.beforeEach(async ({ page }) => {
        await page.goto("index.html");
        await page.getByRole("link", { name: "Personas" }).tap();
    });

    test("stays on the list and keeps the Persona", async ({ page }) => {
        const card = page.getByRole("button", { name: "Register Jack Frost" });
        const popup = page.getByRole("dialog");
        const registered = page.getByRole("img", {
            name: "Registered",
            exact: true,
        });

        await card.tap();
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
        const card = page.getByRole("button", { name: "Register Jack Frost" });
        const popup = page.getByRole("dialog");
        const skills = page.getByRole("link", { name: "Skills" });
        const { x, y } = await skills.boundingBox();

        await card.tap();
        await expect(popup).toBeVisible();
        await page.touchscreen.tap(x + 1, y + 1);

        await expect(popup).toBeHidden();
        await expect(card).toBeFocused();
        await expect(page).toHaveTitle(/^Personas/);
    });

    test("cancels on Escape", async ({ page }) => {
        const card = page.getByRole("button", { name: "Register Jack Frost" });
        const popup = page.getByRole("dialog");

        await card.tap();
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

        await expect(
            persona.getByRole("img", { name: "Registered", exact: true }),
        ).toBeFocused();
        expect(await scrollTop()).toBe(scrolledTo);
    });
});
