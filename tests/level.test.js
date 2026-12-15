const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = pathToFileURL(
  path.resolve(__dirname, "..", "dist", "index.html"),
).href;
const sand = "rgb(230, 214, 160)";
const dim = "rgb(147, 166, 204)";

test.use({ browserName: "webkit", actionTimeout: 5000 });

const personaRow = (page, name) =>
  page.locator("#prows tr", {
    has: page.getByRole("link", { name, exact: true }),
  });

async function typeLevel(page, level) {
  await page.getByRole("button", { name: "Settings" }).click();
  const field = page.getByLabel("Your level");
  await field.fill(level);
  await field.blur();
  await page.getByRole("button", { name: "Close" }).click();
}

test.describe("the Persona browser in a new game", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("lists a Persona above the level, not dimmed", async ({ page }) => {
    await expect(personaRow(page, "Oberon")).not.toHaveClass(/dim/);
  });

  test("leaves out a Persona the story hasn't unlocked", async ({ page }) => {
    await expect(personaRow(page, "Decarabia")).toHaveCount(0);
  });

  test("says the level a Persona needs, not in sand", async ({ page }) => {
    const needs = personaRow(page, "Oberon").locator(".st");
    await expect(needs).toHaveText("Needs Lv 16");
    await expect(needs).toHaveCSS("color", dim);
  });

  test("says the level a recipe's ingredient needs", async ({ page }) => {
    await page.goto(`${builtPage}#p/oberon`);
    const recipe = page.locator("#persona li", {
      hasText: "Orpheus + Mithras",
    });
    await expect(recipe.locator(".st")).toHaveText("Needs Lv 24");
  });

  test("has no level box in the bar", async ({ page }) => {
    await expect(page.locator(".bar input")).toHaveCount(0);
  });
});

test.describe("a level typed in Settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
    await typeLevel(page, "12");
  });

  test("puts a level above it in sand", async ({ page }) => {
    const needs = personaRow(page, "Oberon").locator(".st");
    await expect(needs).toHaveCSS("color", sand);
  });

  test("drops the level once it's reached", async ({ page }) => {
    await typeLevel(page, "16");
    await expect(personaRow(page, "Oberon").locator(".st")).toHaveCount(0);
  });

  test("is still there after a reload", async ({ page }) => {
    await page.reload();
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByLabel("Your level")).toHaveValue("12");
  });
});
