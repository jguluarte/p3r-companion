const { test, expect, devices } = require("@playwright/test");

const { reachLevel } = require("./reach-level.cjs");
const { openFilters, closeFilters } = require("./filters.cjs");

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

    test("slides a completed Persona to the end", async ({ page }) => {
        const personas = page.locator("personas").first().locator("persona");
        const pixie = personas.filter({ hasText: "Pixie" });
        const showCompleted = { name: "Show completed activities" };

        const isLastSliding = () => {
            const last = document.querySelector("personas > :last-child");

            return last.getAnimations().length > 0;
        };

        await page.getByRole("button", { name: "Settings" }).click();
        await page.getByRole("switch", showCompleted).check();
        await page.keyboard.press("Escape");

        await pixie.getByRole("checkbox").check();
        await expect(personas.last()).not.toContainText("Pixie");

        await page.waitForFunction(isLastSliding);
        await expect(personas.last()).toContainText("Pixie");
    });

    test("collapses an entry with its last Persona", async ({ page }) => {
        const entry = page.locator("activity:has(personas)").first();
        const personas = entry.locator("persona");
        const checkboxes = await personas.getByRole("checkbox").all();

        const findCollapsing = () => {
            const collapsing = [...document.querySelectorAll("[inert]")];
            const names = collapsing.map(({ localName }) => localName);

            return names.length > 0 && names;
        };

        for (const checkbox of checkboxes) await checkbox.check();
        await expect(personas).toHaveCount(checkboxes.length);

        const collapsing = await page.waitForFunction(findCollapsing);

        expect(await collapsing.jsonValue()).toEqual(["activity"]);
    });

    test("keeps its save as the open tab scrolls up", async ({ page }) => {
        const firstDay = page.locator("month day date").first();
        const firstActivity = page.locator("activity").first();
        const personas = page.getByRole("link", { name: "Personas" });
        const search = page.getByRole("searchbox", { name: "Filter by name" });
        const lastPersona = page.locator("persona-list > persona").last();
        const scrollTop = () => page.evaluate(() => scrollY);

        await reachLevel(page, 99);
        await firstActivity.getByRole("checkbox").first().check();
        await expect(firstDay).toHaveText("4/9");

        await personas.click();
        await openFilters(page);
        await search.fill("a");
        await closeFilters(page);
        await lastPersona.scrollIntoViewIfNeeded();
        await expect.poll(scrollTop).toBeGreaterThan(0);

        await page.evaluate(() => localStorage.clear());
        await personas.click();

        await expect.poll(scrollTop).toBe(0);
        await openFilters(page);
        await expect(search).toHaveValue("a");

        await closeFilters(page);
        await page.getByRole("link", { name: "Schedule" }).click();
        await expect(firstDay).toHaveText("4/9");
    });

    test("opens a Persona on its Battle panel", async ({ page }) => {
        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();

        const battle = page.getByRole("tabpanel", { name: "Battle" });
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });

        await expect(battle).toBeVisible();
        await expect(fusion).toBeHidden();
    });

    test("sets a Persona's level in tabular figures", async ({ page }) => {
        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();

        const level = page.locator("identity level value");

        await expect(level).toHaveCSS("font-variant-numeric", "tabular-nums");
    });

    test("shows a recipe on a Persona's Fusion panel", async ({ page }) => {
        await reachLevel(page, 8);
        await page.getByRole("link", { name: "Personas" }).click();
        await page.getByRole("link", { name: "Jack Frost" }).click();
        await page.getByRole("tab", { name: "Fusion" }).click();

        const battle = page.getByRole("tabpanel", { name: "Battle" });
        const fusion = page.getByRole("tabpanel", { name: "Fusion" });
        const recipes = fusion.locator("pair");

        await expect(battle).toBeHidden();
        await expect(recipes.first()).toBeVisible();
    });

    test("has formed no Social Bond yet", async ({ page }) => {
        await page.getByRole("link", { name: "Social" }).click();

        const noBond = "Keep playing to unlock your first social bond!";

        await expect(page.getByText(noBond)).toBeVisible();
    });

    test("goes back to the timeline from another page", async ({ page }) => {
        await page.getByRole("link", { name: "Social" }).click();
        await page.getByRole("button", { name: "Go to your timeline" }).click();

        const firstDay = page.locator("month day date").first();

        await expect(page).toHaveURL(/#\/$/);
        await expect(firstDay).toHaveText("4/8");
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

    test("lists more Personas with a DLC on", async ({ page }) => {
        await page.getByRole("link", { name: "Personas" }).click();

        const personas = page.locator("persona-list > persona");
        await expect(personas).not.toHaveCount(0);
        const withoutDLC = await personas.count();

        await page.getByRole("button", { name: "Settings" }).click();
        const settings = page.getByRole("dialog", { name: "Settings" });
        const dlc = { name: "Persona 5 Royal Persona Set 1" };
        await settings.getByRole("switch", dlc).check();

        await expect.poll(() => personas.count()).toBeGreaterThan(withoutDLC);
    });

    test.describe("showing the ingredients of a Persona to fuse", () => {
        const hasText = "Personas to Fuse";

        let fusion, omoikane, ingredients;

        test.beforeEach(async ({ page }) => {
            fusion = page.locator("activity", { hasText }).first();
            omoikane = fusion.getByRole("checkbox", { name: "Omoikane" });
            ingredients = page.getByRole("dialog");

            await omoikane.tap({ force: true });
            await expect(ingredients).toHaveAccessibleName("Omoikane");
        });

        function recordClick(ingredients) {
            const click = {};

            const record = () => {
                click.wereOpenAtClick = ingredients.matches(":popover-open");
            };

            document.addEventListener("click", record, { capture: true });

            return click;
        }

        test("only closes them with a tap on another fusion", async () => {
            const name = "Jack Frost";
            const jackFrost = fusion.getByRole("checkbox", { name });
            const click = await ingredients.evaluateHandle(recordClick);

            await jackFrost.tap({ force: true });
            const { wereOpenAtClick } = await click.jsonValue();

            expect(wereOpenAtClick).toBe(true);
            await expect(ingredients).toHaveCount(0);
        });

        test("goes back to the checkbox with Escape", async ({ page }) => {
            await page.keyboard.press("Escape");

            await expect(ingredients).toHaveCount(0);
            await expect(omoikane).toBeFocused();
        });
    });

    for (const device of ["iPhone 15", "iPad Pro 11"]) {
        test.describe(`with Settings open on an ${device}`, () => {
            test.use({ viewport: devices[device].viewport });

            test("only closes them with a tap on a link", async ({ page }) => {
                const button = page.getByRole("button", { name: "Settings" });
                const settings = page.getByRole("dialog", { name: "Settings" });
                const skills = page.getByRole("link", { name: "Skills" });

                await button.tap();
                await expect(settings).toBeVisible();
                await skills.tap({ force: true });

                await expect(settings).toBeHidden();
                await expect(page).toHaveURL(/#\/$/);
                await expect(button).toBeFocused();
            });
        });
    }

    test.describe("turned to landscape", () => {
        test.use({ viewport: devices["iPad Pro 11 landscape"].viewport });

        test("shows both of a Persona's panels at once", async ({ page }) => {
            await reachLevel(page, 8);
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const battle = page.getByRole("tabpanel", { name: "Battle" });
            const fusion = page.getByRole("tabpanel", { name: "Fusion" });

            await expect(battle).toBeVisible();
            await expect(fusion).toBeVisible();
        });
    });

    test.describe("on a phone in landscape", () => {
        test.use({ viewport: devices["iPhone 15 landscape"].viewport });

        test("only closes Settings with a tap on a title", async ({ page }) => {
            await reachLevel(page, 8);
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const moves = page.getByRole("list", { name: "Moves" });
            const button = page.getByRole("button", { name: "Settings" });
            const settings = page.getByRole("dialog", { name: "Settings" });
            const smallScreenTitle = page.locator("small-screen-title");
            const scrollTop = () => page.evaluate(() => scrollY);

            await moves.scrollIntoViewIfNeeded();
            await expect(smallScreenTitle).toBeVisible();
            const scrolledTo = await scrollTop();

            await button.tap();
            await expect(settings).toBeVisible();
            await smallScreenTitle.tap({ force: true });

            await expect(settings).toBeHidden();
            expect(await scrollTop()).toBe(scrolledTo);
        });
    });

    test.describe("on a phone", () => {
        test.use({ viewport: devices["iPhone 15"].viewport });

        function recordTitleOpacity() {
            window.titleOpacities = [];

            const record = () => {
                const title = document.querySelector("small-screen-title");

                if (title)
                    window.titleOpacities.push(getComputedStyle(title).opacity);
                requestAnimationFrame(record);
            };

            requestAnimationFrame(record);
        }

        test("opens a Persona with no small screen title", async ({ page }) => {
            await reachLevel(page, 8);
            await page.getByRole("link", { name: "Personas" }).click();
            await page.evaluate(recordTitleOpacity);
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const opacities = () => page.evaluate(() => window.titleOpacities);
            const frames = async () => (await opacities()).length;

            await expect.poll(frames).toBeGreaterThan(30);

            const shown = (await opacities()).filter((opacity) => opacity > 0);

            expect(shown).toEqual([]);
        });

        test("keeps the list's height as a Persona starts to collapse", async ({
            page,
        }) => {
            const personas = page.locator("personas").first();
            const pixie = personas.getByRole("checkbox", { name: "Pixie" });

            const measureCollapse = () => {
                const list = document.querySelector("personas");
                const bottom = (e) => e.getBoundingClientRect().bottom;

                return (
                    list.querySelector("persona[inert]") && {
                        listBottom: bottom(list),
                        lastPersonaBottom: bottom(list.lastElementChild),
                    }
                );
            };

            await pixie.check();

            const collapse = await page.waitForFunction(measureCollapse);
            const { listBottom, lastPersonaBottom } =
                await collapse.jsonValue();

            expect(listBottom).toBeCloseTo(lastPersonaBottom, 0);
        });

        test("shows the small screen title once scrolled", async ({ page }) => {
            await reachLevel(page, 8);
            await page.getByRole("link", { name: "Personas" }).click();
            await page.getByRole("link", { name: "Jack Frost" }).click();

            const moves = page.getByRole("list", { name: "Moves" });
            const smallScreenTitle = page.locator("small-screen-title");

            await expect(moves).toBeVisible();
            await expect(smallScreenTitle).toBeHidden();

            await moves.scrollIntoViewIfNeeded();

            await expect(smallScreenTitle).toBeVisible();
        });
    });
});
