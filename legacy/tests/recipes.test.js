const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");
const sample = require("../data/check/recipes_sample.json");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

const siteOf = (source) => new URL(source).hostname;

const listedRecipes = (found) => [
  ...found.recipes.map((ingredients) => ({
    ingredients,
    site: siteOf(found.source),
  })),
  ...(found.recipes2 ?? []).map((ingredients) => ({
    ingredients,
    site: siteOf(found.source2),
  })),
];

const personasWith = (field) =>
  Object.entries(sample).filter(([, found]) => found[field] != null);

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.describe("with Plan past my progress on, on the Fuse tab", () => {
  let calculator;

  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.getByRole("link", { name: "Fuse", exact: true }).click();
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByLabel("Plan past my progress").check();
    await page.getByRole("button", { name: "Close" }).click();
    calculator = page.getByRole("region", { name: "Calculator" });
  });

  for (const [persona, found] of Object.entries(sample))
    test(`each recipe the sites list for ${persona} makes it`, async () => {
      for (const { ingredients, site } of listedRecipes(found)) {
        const [a, b] = ingredients;
        await calculator.getByLabel("Persona A").fill(a);
        await calculator.getByLabel("Persona A").press("Tab");
        await calculator.getByLabel("Persona B").fill(b);
        await calculator.getByLabel("Persona B").press("Tab");
        await expect
          .soft(calculator, `${a} + ${b}, as ${site} lists it`)
          .toContainText(`${a} + ${b} = ${persona}`);
      }
    });

  test("lists as many recipes without DLC as the second site counts", async () => {
    for (const [persona, found] of personasWith("total2_nondlc_stated")) {
      await calculator.getByLabel("Recipes for").fill(persona);
      await calculator.getByLabel("Recipes for").press("Tab");
      await expect
        .soft(
          calculator.getByRole("listitem"),
          `${persona}, as ${siteOf(found.source2)} counts them`,
        )
        .toHaveCount(found.total2_nondlc_stated);
    }
  });

  test.describe("and Show what I can't get yet", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole("button", { name: "Settings" }).click();
      await page.getByLabel("Show what I can't get yet").check();
      await page.getByRole("button", { name: "Close" }).click();
    });

    test("lists as many recipes as the second site counts", async () => {
      for (const [persona, found] of personasWith("total2_stated")) {
        await calculator.getByLabel("Recipes for").fill(persona);
        await calculator.getByLabel("Recipes for").press("Tab");
        await expect
          .soft(
            calculator.getByRole("listitem"),
            `${persona}, as ${siteOf(found.source2)} counts them`,
          )
          .toHaveCount(found.total2_stated);
      }
    });
  });
});

test.describe("with Show what I can't get yet on, on the Personas tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByLabel("Show what I can't get yet").check();
    await page.getByRole("button", { name: "Close" }).click();
  });

  test("each Persona's page shows the base level Game8 lists", async ({
    page,
  }) => {
    for (const [persona, found] of personasWith("base_level_game8")) {
      await page.getByRole("searchbox").fill(persona);
      await page.getByRole("link", { name: persona, exact: true }).click();
      await expect
        .soft(
          page.getByTitle("Base level").filter({ visible: true }),
          `${persona}, as ${siteOf(found.source)} lists it`,
        )
        .toHaveText(`Lv ${found.base_level_game8}`);
      await page.getByRole("link", { name: "Back", exact: true }).click();
    }
  });

  test("each Persona's page shows the stats Game8 lists", async ({ page }) => {
    for (const [persona, found] of personasWith("stats_game8")) {
      const stats = Object.entries(found.stats_game8)
        .map(([stat, value]) => `${stat} ${value}`)
        .join(", ");
      await page.getByRole("searchbox").fill(persona);
      await page.getByRole("link", { name: persona, exact: true }).click();
      await expect
        .soft(
          page.getByRole("img", { name: /^St / }).filter({ visible: true }),
          `${persona}, as ${siteOf(found.source)} lists it`,
        )
        .toHaveAccessibleName(stats);
      await page.getByRole("link", { name: "Back", exact: true }).click();
    }
  });

  test("estimates the summon cost the second site lists", async ({ page }) => {
    for (const [persona, found] of personasWith("compendium_cost2")) {
      await page.getByRole("searchbox").fill(persona);
      await page.getByRole("link", { name: persona, exact: true }).click();
      await page.getByLabel("Registered in my compendium").check();
      await expect
        .soft(
          page.getByLabel("Summon cost"),
          `${persona}, as ${siteOf(found.source2)} lists it`,
        )
        .toHaveAttribute("placeholder", String(found.compendium_cost2));
      await page.getByRole("link", { name: "Back", exact: true }).click();
    }
  });
});
