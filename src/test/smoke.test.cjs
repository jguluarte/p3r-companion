const { test, expect, devices } = require("@playwright/test");

test.describe("a new game", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("index.html");
    });

    test("opens on the first day without an error", async ({ page }) => {
        const firstDay = page.locator("month day date").first();

        await expect(firstDay).toHaveText("4/8");

        const logged = await page.consoleMessages();
        const errors = logged.filter((message) => message.type() === "error");

        expect(errors.map((message) => message.text())).toEqual([]);
        expect(await page.pageErrors()).toEqual([]);
    });

    test("keeps a completed activity after a reload", async ({ page }) => {
        const firstActivity = page.locator("activity").first();
        const ownLabel = firstActivity.locator(":scope > label");
        const checkbox = ownLabel.getByRole("checkbox");
        const showCompleted = { name: "Show completed activities" };

        await checkbox.check();
        await page.reload();
        await page.getByRole("button", { name: "Settings" }).click();
        await page.getByRole("switch", showCompleted).check();

        await expect(checkbox).toBeChecked();
    });

    test("opens a Persona on its Battle panel", async ({ page }) => {
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();

        const battle = page.getByRole("tabpanel", { name: "Battle" });
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });

        await expect(battle).toBeVisible();
        await expect(fusion).toBeHidden();
    });

    test("shows a recipe on a Persona's Fusion panel", async ({ page }) => {
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await page.getByRole("tab", { name: "Fusion" }).click();

        const battle = page.getByRole("tabpanel", { name: "Battle" });
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });
        const recipes = fusion.locator("pair");

        await expect(battle).toBeHidden();
        await expect(recipes.first()).toBeVisible();
    });

    test.describe("on a phone", () => {
        test.use({ viewport: devices["iPhone 13"].viewport });

        test("carries a Persona's name under the header", async ({ page }) => {
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const main = page.getByRole("main");
            const header = page.locator("app-header");
            const nameInHeader = header.locator("page-name");
            const name = main.getByText("Jack Frost").first();

            const footOf = (element) => element.getBoundingClientRect().bottom;
            const headerFoot = await header.evaluate(footOf);
            const nameFoot = await name.evaluate(footOf);
            const scrollPageBy = (y) => page.evaluate((y) => scrollBy(0, y), y);

            await scrollPageBy(nameFoot - headerFoot + 2);
            await expect(nameInHeader).toHaveText("Jack Frost");

            await scrollPageBy(-4);
            await expect(nameInHeader).toHaveCount(0);
        });
    });

    test("has formed no Social Bond yet", async ({ page }) => {
        await page.getByRole("link", { name: "Social" }).click();

        const noBond = "Keep playing to unlock your first social bond!";

        await expect(page.getByText(noBond)).toBeVisible();
    });

    test("lists the skills on the Skills page", async ({ page }) => {
        await page.getByRole("link", { name: "Skills" }).click();

        const skills = page.getByRole("table", { name: "Skills" });

        await expect(skills.getByRole("rowheader")).not.toHaveCount(0);
    });

    test("opens a skill's page from the Skills page", async ({ page }) => {
        await page.getByRole("link", { name: "Skills" }).click();
        await page.getByRole("link", { name: "Agi", exact: true }).click();

        const learners = page.getByRole("list", { name: "Learned by" });

        await expect(learners.getByRole("link").first()).toHaveText("Orpheus");
    });

    test("lists more Personas with a DLC pack on", async ({ page }) => {
        await page.getByRole("link", { name: "Personas" }).click();

        const personas = page.locator("persona-list > persona");
        await expect(personas).not.toHaveCount(0);
        const withoutDLC = await personas.count();

        await page.getByRole("button", { name: "Settings" }).click();
        const settings = page.getByRole("dialog", { name: "Settings" });
        await settings.getByRole("switch").first().check();

        await expect.poll(() => personas.count()).toBeGreaterThan(withoutDLC);
    });

    test.describe("turned to landscape", () => {
        test.use({ viewport: devices["iPad Pro 11 landscape"].viewport });

        test("shows both of a Persona's panels at once", async ({ page }) => {
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const battle = page.getByRole("tabpanel", { name: "Battle" });
            const fusion = page.getByRole("tabpanel", { name: "Fusion" });

            await expect(battle).toBeVisible();
            await expect(fusion).toBeVisible();
        });
    });
});
