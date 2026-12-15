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
  page
    .getByRole("row")
    .filter({ has: page.getByRole("link", { name, exact: true }) });

const levelField = (page) => page.getByLabel("Your level", { exact: true });

const hideAboveLevel = (page) =>
  page.getByLabel("Hide Personas above my level", { exact: true });

async function typeLevel(page, level) {
  await page.getByRole("button", { name: "Settings" }).click();
  await levelField(page).fill(level);
}

async function closeSettings(page) {
  await page.getByRole("button", { name: "Close" }).click();
}

async function tapAwayFromSettings(page) {
  await page.getByRole("heading", { name: "Personas", exact: true }).click();
}

async function typedLevelAfterReload(page) {
  await page.reload();
  await page.getByRole("button", { name: "Settings" }).click();
  return levelField(page);
}

test.describe("the Persona browser in a new game", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("lists a Persona above the level, not dimmed", async ({ page }) => {
    const oberon = personaRow(page, "Oberon");
    await expect(oberon).toBeVisible();
    await expect(oberon).not.toHaveClass(/dim/);
  });

  test("leaves out a Persona the story hasn't unlocked", async ({ page }) => {
    await expect(personaRow(page, "Decarabia")).toHaveCount(0);
  });

  test("says the level a Persona needs, not in sand", async ({ page }) => {
    const needs = personaRow(page, "Oberon").getByText("Needs Lv 16");
    await expect(needs).toBeVisible();
    await expect(needs).toHaveCSS("color", dim);
  });

  test("greys out hiding above a level he hasn't typed", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(hideAboveLevel(page)).toBeDisabled();
  });

  test("shows a recipe needing a higher level", async ({ page }) => {
    await page.goto(`${builtPage}#p/oberon`);
    const recipe = page
      .getByRole("listitem")
      .filter({ hasText: "Orpheus + Mithras" });
    await expect(recipe).toBeVisible();
    await expect(recipe).not.toHaveClass(/dim/);
    await expect(recipe.getByText("Needs Lv 24")).toBeVisible();
  });
});

test.describe("a level typed in Settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
    await typeLevel(page, "12");
    await closeSettings(page);
  });

  test("hides a Persona above it from the list", async ({ page }) => {
    // Oberon is Lv 16 (data/comp/emperor.json)
    await expect(page.locator("#personas")).not.toContainText("Oberon");
  });

  test("says how many Personas above it are hidden", async ({ page }) => {
    await expect(page.locator("#personas")).toContainText(
      /\d+ Personas above Lv 12 are hidden\./,
    );
  });

  test("drops the level once it's reached", async ({ page }) => {
    await typeLevel(page, "16");
    await closeSettings(page);
    const oberon = personaRow(page, "Oberon");
    await expect(oberon).toBeVisible();
    await expect(oberon.getByText("Needs Lv 16")).toHaveCount(0);
  });

  test("is still there after a reload", async ({ page }) => {
    await expect(await typedLevelAfterReload(page)).toHaveValue("12");
  });

  test("is kept when he taps away from Settings", async ({ page }) => {
    await typeLevel(page, "14");
    await tapAwayFromSettings(page);
    await expect(await typedLevelAfterReload(page)).toHaveValue("14");
  });
});

test.describe("a level typed with hiding above it turned off", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
    await typeLevel(page, "12");
    await levelField(page).press("Enter");
    await hideAboveLevel(page).uncheck();
    await closeSettings(page);
  });

  test("lists a Persona above it", async ({ page }) => {
    await expect(personaRow(page, "Oberon")).toBeVisible();
  });

  test("puts a level above it in sand", async ({ page }) => {
    const needs = personaRow(page, "Oberon").getByText("Needs Lv 16");
    await expect(needs).toHaveCSS("color", sand);
  });
});
