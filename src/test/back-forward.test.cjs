const { test, expect, devices } = require("@playwright/test");

const { reachLevel } = require("./reach-level.cjs");
const { openFilters, closeFilters } = require("./filters.cjs");

test.describe("back and forward", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("index.html");
    });

    test("goes back through the tabs it visited", async ({ page }) => {
        const social = page.getByRole("link", { name: "Social" });
        const personas = page.getByRole("link", { name: "Personas" });
        const skills = page.getByRole("link", { name: "Skills" });

        await social.click();
        await expect(social).toHaveAttribute("aria-current", "page");
        await personas.click();
        await expect(personas).toHaveAttribute("aria-current", "page");
        await skills.click();
        await expect(skills).toHaveAttribute("aria-current", "page");

        await page.goBack();
        await expect(personas).toHaveAttribute("aria-current", "page");

        await page.goBack();
        await expect(social).toHaveAttribute("aria-current", "page");
    });

    test("goes forward to the tab it went back from", async ({ page }) => {
        const social = page.getByRole("link", { name: "Social" });
        const personas = page.getByRole("link", { name: "Personas" });

        await social.click();
        await expect(social).toHaveAttribute("aria-current", "page");
        await personas.click();
        await expect(personas).toHaveAttribute("aria-current", "page");
        await page.goBack();
        await expect(social).toHaveAttribute("aria-current", "page");

        await page.goForward();

        await expect(personas).toHaveAttribute("aria-current", "page");
    });

    test("adds no back step for the open Schedule tab", async ({ page }) => {
        await page.getByRole("link", { name: "Schedule" }).click();
        await expect(page).toHaveURL(/#\/$/);

        await page.goBack();

        await expect(page).toHaveURL("about:blank");
    });

    test("goes back to a Persona from the timeline", async ({ page }) => {
        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await expect(page).toHaveTitle(/^Jack Frost/);
        await page.getByRole("button", { name: "Go to your timeline" }).click();
        await expect(page).toHaveURL(/#\/$/);

        await page.goBack();

        await expect(page).toHaveTitle(/^Jack Frost/);
    });

    test("returns to the Personas list's scroll spot", async ({ page }) => {
        await reachLevel(page, 99);
        await page.getByRole("link", { name: "Personas" }).click();

        const row = page.locator("persona-list > persona").nth(40);
        await row.scrollIntoViewIfNeeded();
        const scrolledTo = await page.evaluate(() => scrollY);
        await row.getByRole("link").click();
        await expect(page).not.toHaveTitle(/^Personas/);

        await page.goBack();

        await expect(page).toHaveTitle(/^Personas/);
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrolledTo);
    });

    test("returns to the Personas search it left", async ({ page }) => {
        const search = page.getByRole("searchbox", { name: "Filter by name" });
        const names = page.locator("persona-list > persona > name");

        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await openFilters(page);
        await search.fill("Jack");
        await closeFilters(page);
        const listed = await names.allTextContents();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await expect(page).toHaveTitle(/^Jack Frost/);

        await page.goBack();
        await openFilters(page);

        await expect(search).toHaveValue("Jack");
        await expect(names).toHaveText(listed);
    });

    test("returns to the grouped search and sort it left", async ({ page }) => {
        const exact = true;
        const affinities = page.getByRole("group", { name: "Affinities" });
        const fire = affinities.getByRole("button", { name: "fire", exact });
        const ice = affinities.getByRole("button", { name: "ice", exact });
        const weak = affinities.getByRole("button", { name: "weak", exact });
        const learns = page.getByRole("group", { name: "Learns" });
        const dia = learns.getByRole("button", { name: "Dia", exact });

        const sentence = page.locator("persona-list search-sentence");
        const conditions = sentence.locator("condition");
        const conjunctions = sentence.locator("[data-conjunction]");
        const level = page.getByRole("columnheader", { name: "Lvl" });
        const names = page.locator("persona-list > persona > name");

        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();

        await openFilters(page);
        await fire.click();
        await weak.click();
        await learns.getByRole("searchbox").fill("Dia");
        await dia.click();
        await ice.click();
        await weak.click();
        await closeFilters(page);

        await sentence.getByRole("button", { name: "group" }).click();
        await sentence.getByRole("button", { name: "fire weak" }).click();
        await sentence.getByRole("button", { name: "ice weak" }).click();
        await level.getByRole("button").click();
        await level.getByRole("button").click();

        const listed = await names.allTextContents();
        await page.getByRole("link", { name: "Pixie" }).click();
        await expect(page).toHaveTitle(/^Pixie/);

        await page.goBack();

        await expect(conditions).toHaveText([
            "fire weak",
            "ice weak",
            "Learns Dia",
        ]);
        await expect(conjunctions).toHaveText(["or", "and"]);
        await expect(level).toHaveAttribute("aria-sort", "descending");
        await expect(names).toHaveText(listed);
    });

    test("returns to the hidden Personas it was showing", async ({ page }) => {
        const showAll = page.getByRole("switch", { name: "Show all Personas" });
        const showDLC = page.getByRole("switch", { name: "Show DLC Personas" });
        const jackFrost = page.getByRole("link", { name: "Jack Frost" });

        await page.getByRole("link", { name: "Personas" }).click();
        await expect(page).toHaveTitle(/^Personas/);
        await expect(jackFrost).toHaveCount(0);

        await openFilters(page);
        await showAll.check();
        await showDLC.check();
        await closeFilters(page);
        await jackFrost.click();
        await expect(page).toHaveTitle(/^Jack Frost/);

        await page.goBack();

        await expect(page).toHaveTitle(/^Personas/);
        await expect(jackFrost).toBeVisible();

        await openFilters(page);

        await expect(showAll).toBeChecked();
        await expect(showDLC).toBeChecked();
    });

    test("opens the Personas tab with an empty search", async ({ page }) => {
        const personas = page.getByRole("link", { name: "Personas" });
        const search = page.getByRole("searchbox", { name: "Filter by name" });
        const showAll = page.getByRole("switch", { name: "Show all Personas" });
        const showDLC = page.getByRole("switch", { name: "Show DLC Personas" });
        const conditions = page.locator("persona-list condition");

        await personas.click();
        await openFilters(page);
        await search.fill("Jack");
        await showAll.check();
        await showDLC.check();
        await closeFilters(page);
        await expect(conditions).toHaveCount(1);
        await page.getByRole("link", { name: "Skills" }).click();
        await expect(page).toHaveTitle(/^Skills/);

        await personas.click();
        await expect(page).toHaveTitle(/^Personas/);
        await openFilters(page);

        await expect(search).toHaveValue("");
        await expect(conditions).toHaveCount(0);
        await expect(showAll).not.toBeChecked();
        await expect(showDLC).not.toBeChecked();
    });

    test("returns to the Skills filters it left", async ({ page }) => {
        const search = page.getByRole("searchbox");
        const types = page.getByRole("group", { name: "Type" });
        const fire = types.getByRole("button", { name: "fire" });
        const resources = page.getByRole("group", { name: "Cost" });
        const sp = resources.getByRole("button", { name: "sp" });
        const cost = page.getByRole("columnheader", { name: "Cost" });
        const names = page.locator("skill-list > skill > name");

        await page.getByRole("link", { name: "Skills" }).click();
        await openFilters(page);
        await search.fill("Agi");
        await fire.click();
        await sp.click();
        await closeFilters(page);
        await cost.getByRole("button").click();
        await cost.getByRole("button").click();
        const listed = await names.allTextContents();
        await page.getByRole("link", { name: "Agi", exact: true }).click();
        await expect(page).toHaveTitle(/^Agi/);

        await page.goBack();
        await openFilters(page);

        await expect(search).toHaveValue("Agi");
        await expect(fire).toHaveAttribute("aria-pressed", "true");
        await expect(sp).toHaveAttribute("aria-pressed", "true");
        await expect(cost).toHaveAttribute("aria-sort", "descending");
        await expect(names).toHaveText(listed);
    });

    test("opens the Skills tab with its filters cleared", async ({ page }) => {
        const skills = page.getByRole("link", { name: "Skills" });
        const search = page.getByRole("searchbox");
        const types = page.getByRole("group", { name: "Type" });
        const pressedTypes = types.getByRole("button", { pressed: true });
        const fire = types.getByRole("button", { name: "fire" });
        const cost = page.getByRole("columnheader", { name: "Cost" });
        const skill = page.getByRole("columnheader", { name: "Skill" });

        await skills.click();
        await openFilters(page);
        await search.fill("Agi");
        await fire.click();
        await closeFilters(page);
        await cost.getByRole("button").click();
        await page.getByRole("link", { name: "Personas" }).click();
        await expect(page).toHaveTitle(/^Personas/);

        await skills.click();
        await expect(page).toHaveTitle(/^Skills/);
        await openFilters(page);

        await expect(search).toHaveValue("");
        await expect(pressedTypes).toHaveCount(0);
        await expect(skill).toHaveAttribute("aria-sort", "ascending");
    });

    test("goes back twice along the recipes it followed", async ({ page }) => {
        const fusionTab = page.getByRole("tab", { name: "Fusion" });
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });
        const firstPair = fusion.locator("pair").first();
        const firstIngredient = firstPair.getByRole("link").first();

        await reachLevel(page, 99);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await fusionTab.click();
        await firstIngredient.click();
        await expect(page).not.toHaveTitle(/^Jack Frost/);
        const ingredientTitle = await page.title();
        await fusionTab.click();
        await firstIngredient.click();
        await expect(page).not.toHaveTitle(ingredientTitle);

        await page.goBack();
        await expect(page).toHaveTitle(ingredientTitle);

        await page.goBack();
        await expect(page).toHaveTitle(/^Jack Frost/);
    });

    test.describe("on a wide screen", () => {
        test.use({ viewport: devices["iPad Pro 11 landscape"].viewport });

        test("returns to the recipe list's scroll spot", async ({ page }) => {
            const recipes = page.getByRole("tabpanel", { name: "Fuse me" });
            const pair = recipes.locator("pair").last();
            const scrollTop = () => recipes.evaluate((list) => list.scrollTop);

            await reachLevel(page, 99);
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Slime" }).click();
            await pair.scrollIntoViewIfNeeded();
            const scrolledTo = await scrollTop();
            await pair.getByRole("link").first().click();
            await expect(page).not.toHaveTitle(/^Slime/);

            await page.goBack();

            await expect(page).toHaveTitle(/^Slime/);
            await expect.poll(scrollTop).toBe(scrolledTo);
        });
    });
});
