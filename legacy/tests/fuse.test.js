const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.describe("a new game, on the Fuse tab", () => {
  let calculator, builder;

  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.getByRole("link", { name: "Fuse", exact: true }).click();
    calculator = page.getByRole("region", { name: "Calculator" });
    builder = page.getByRole("region", { name: "Builder" });
  });

  test.describe("typing a Persona's name", () => {
    test("suggests the Personas whose names match", async ({ page }) => {
      await calculator.getByLabel("Persona A").pressSequentially("jack");
      const suggestions = page.getByRole("listbox").getByRole("option");
      // the two Personas under data/ named with "jack", lowest level first
      await expect(suggestions).toHaveCount(2);
      await expect(suggestions.nth(0)).toContainText("Jack Frost");
      await expect(suggestions.nth(1)).toContainText("Jack-o'-Lantern");
    });

    test("fills in the suggestion he taps", async ({ page }) => {
      const personaA = calculator.getByLabel("Persona A");
      await personaA.pressSequentially("omoi");
      await page.getByRole("option", { name: /^Omoikane/ }).click();
      await expect(personaA).toHaveValue("Omoikane");
      await expect(page.getByRole("listbox")).toBeHidden();
    });

    test("takes the top suggestion on Enter", async () => {
      const personaA = calculator.getByLabel("Persona A");
      await personaA.pressSequentially("pix");
      await personaA.press("Enter");
      await expect(personaA).toHaveValue("Pixie");
    });

    test("reads a name typed in any case", async () => {
      const personaA = calculator.getByLabel("Persona A");
      await personaA.fill("jack frost");
      await personaA.press("Tab");
      await expect(personaA).toHaveValue("Jack Frost");
    });

    test("says when no Persona has that name", async () => {
      await calculator.getByLabel("Persona A").fill("Pixxie");
      await calculator.getByLabel("Persona A").press("Tab");
      await expect(calculator.getByRole("status")).toHaveText(
        'No Persona named "Pixxie".',
      );
    });
  });

  test.describe("fusing two Personas", () => {
    test("two Arcana: Omoikane + Pixie make Jack Frost", async () => {
      await calculator.getByLabel("Persona A").fill("Omoikane");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Pixie");
      await calculator.getByLabel("Persona B").press("Tab");
      // Hierophant x Lovers is Magician (data/chart.json). (7 + 2) / 2 rounds
      // down to 4, plus 1 is 5, and the lowest Magician at or above 5 is Jack
      // Frost (data/rules.md). Game8 lists the recipe
      // (data/check/recipes_sample.json).
      await expect(calculator).toContainText("Omoikane + Pixie = Jack Frost");
    });

    test("same Arcana: Silky + Tam Lin make Pixie", async () => {
      await calculator.getByLabel("Persona A").fill("Silky");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Tam Lin");
      await calculator.getByLabel("Persona B").press("Tab");
      // Same Arcana gives a lower Persona of that Arcana (data/rules.md).
      // Game8 and a second source both list it as Pixie's only recipe
      // (data/check/recipes_sample.json).
      await expect(calculator).toContainText("Silky + Tam Lin = Pixie");
    });

    test("skips an ingredient: Slime + Black Frost make Orpheus", async () => {
      await calculator.getByLabel("Persona A").fill("Slime");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Black Frost");
      await calculator.getByLabel("Persona B").press("Tab");
      // Steam's example in data/rules.md, "Same-Arcana fusion": the closest
      // lower Fool is Slime, an ingredient, so it steps down to Orpheus
      await expect(calculator).toContainText("Slime + Black Frost = Orpheus");
    });

    test("special fusion: Rangda + Barong make Shiva", async () => {
      await calculator.getByLabel("Persona A").fill("Rangda");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Barong");
      await calculator.getByLabel("Persona B").press("Tab");
      // Shiva's recipe in data/special.json; Tower, Lv 82 in
      // data/comp/tower.json
      await expect(calculator).toContainText("Rangda + Barong = Shiva");
      await expect(calculator).toContainText("Tower · Lv 82 · special");
    });

    test("past the top: Satan + Vishnu make Ananta, unconfirmed", async () => {
      await calculator.getByLabel("Persona A").fill("Satan");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Vishnu");
      await calculator.getByLabel("Persona B").press("Tab");
      // Judgement x Sun is Aeon (data/chart.json). (82 + 78) / 2 + 1 is 81,
      // past Ananta (73), the highest Aeon a normal fusion makes
      // (data/comp/aeon.json). The Guide's "Where sources differ" says the
      // fan data gives that highest one and no guide confirms it.
      await expect(calculator).toContainText("Satan + Vishnu = Ananta");
      await expect(calculator).toContainText(
        "These two add up past the highest Aeon Persona.",
      );
    });

    test("says to check in game where same-Arcana rules differ", async () => {
      await calculator.getByLabel("Persona A").fill("Pixie");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Narcissus");
      await calculator.getByLabel("Persona B").press("Tab");
      // Guides give three same-Arcana rules (the Guide's "Where sources
      // differ"), and they part where Tam Lin (13) sits just above this pair's
      // average of 12.5 (data/comp/lovers.json)
      await expect(calculator).toContainText(
        "Same-Arcana fusion: guides give different rules, " +
          "so check this one in game.",
      );
    });
  });

  test.describe("a fusion that can't be made", () => {
    test("asks for two different Personas", async () => {
      await calculator.getByLabel("Persona A").fill("Pixie");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Pixie");
      await calculator.getByLabel("Persona B").press("Tab");
      await expect(calculator).toContainText("Pick two different Personas.");
    });

    test("Death and Aeon fuse into nothing", async () => {
      await calculator.getByLabel("Persona A").fill("Pisaca");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Nidhoggr");
      await calculator.getByLabel("Persona B").press("Tab");
      // Death x Aeon has no result (data/chart.json, data/rules.md)
      await expect(
        calculator.getByText("These two don't fuse into anything.", {
          exact: true,
        }),
      ).toBeVisible();
    });

    test("says why Black Frost can't be fused yet", async () => {
      await calculator.getByLabel("Persona A").fill("Slime");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Black Frost");
      await calculator.getByLabel("Persona B").press("Tab");
      // Black Frost's recipe holds King Frost (data/special.json), which
      // Elizabeth's request #24 unlocks (data/rules.md)
      await expect(calculator).toContainText(
        "Black Frost is locked: its recipe needs King Frost, which needs " +
          "Elizabeth's request #24",
      );
    });
  });

  test.describe("the result of Omoikane + Pixie", () => {
    test.beforeEach(async () => {
      await calculator.getByLabel("Persona A").fill("Omoikane");
      await calculator.getByLabel("Persona A").press("Tab");
      await calculator.getByLabel("Persona B").fill("Pixie");
      await calculator.getByLabel("Persona B").press("Tab");
    });

    test("shows its Arcana and level", async () => {
      // Jack Frost in data/comp/magician.json
      await expect(calculator).toContainText("Jack Frost Magician · Lv 8");
    });

    test("opens its page when he taps it", async ({ page }) => {
      await calculator
        .getByRole("link", { name: "Jack Frost", exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: "Jack Frost", level: 2 }),
      ).toBeVisible();
    });
  });

  test("lists a special recipe of three Personas", async () => {
    await calculator.getByLabel("Recipes for").fill("Norn");
    await calculator.getByLabel("Recipes for").press("Tab");
    // Norn's recipe in data/special.json
    await expect(calculator.getByRole("listitem")).toContainText(
      "Clotho + Lachesis + Atropos",
    );
  });

  test("the builder plans a fusion that makes Jack Frost", async () => {
    await builder.getByLabel("Target").fill("Jack Frost");
    await builder.getByLabel("Target").press("Tab");
    await expect(
      builder.getByText(/^Fuse .+ \+ .+ into Jack Frost\.$/).first(),
    ).toBeVisible();
  });

  test("the builder says Jack Frost can't take a Fire skill", async () => {
    await builder.getByLabel("Target").fill("Jack Frost");
    await builder.getByLabel("Target").press("Tab");
    await builder.getByLabel("Add a skill").fill("Agi");
    await builder.getByLabel("Add a skill").press("Tab");
    // Game8's example in data/check/rules_confirm.md, "Skills inherited in
    // a normal fusion"; Agi is a Fire skill in data/skills.json
    await expect(builder).toContainText(
      "Agi: Jack Frost can't inherit Fire skills.",
    );
  });
});
