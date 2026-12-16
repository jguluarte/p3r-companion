const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = pathToFileURL(
  path.resolve(__dirname, "..", "dist", "index.html"),
).href;

test.use({ browserName: "webkit", actionTimeout: 5000 });

const personaRows = (page) =>
  page.getByRole("row").filter({ has: page.getByRole("link") });

const personaRow = (page, name) =>
  page
    .getByRole("row")
    .filter({ has: page.getByRole("link", { name, exact: true }) });

const day = (page, date) =>
  page.locator("section.day", {
    has: page.getByRole("heading", { name: date }),
  });

async function openSettings(page) {
  await page.getByRole("button", { name: "Settings" }).click();
  return page.getByRole("dialog", { name: "Settings" });
}

test.describe("the Personas list in a new game", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("finds the Personas named with pixie", async ({ page }) => {
    await page.getByRole("searchbox").fill("pixie");
    // Pixie (data/comp/lovers.json), High Pixie (data/comp/priestess.json)
    await expect(personaRows(page)).toHaveCount(2);
    await expect(personaRow(page, "Pixie")).toBeVisible();
    await expect(personaRow(page, "High Pixie")).toBeVisible();
  });

  test("finds Pixie by a skill, with the level it learns it", async ({
    page,
  }) => {
    await page.getByRole("searchbox").fill("zio");
    // Pixie learns Zio at Lv 4 (data/comp/lovers.json)
    await expect(personaRow(page, "Pixie")).toContainText("Zio at Lv 4");
  });

  test("says when nothing matches", async ({ page }) => {
    await page.getByRole("searchbox").fill("Pixxie");
    await expect(page.getByText("Nothing matches.")).toBeVisible();
  });

  test("shows only the Arcana he picks", async ({ page }) => {
    await page.getByRole("combobox", { name: "Arcana" }).selectOption("Lovers");
    // Pixie is Lovers (data/comp/lovers.json), Orpheus is Fool
    await expect(personaRow(page, "Pixie")).toBeVisible();
    await expect(personaRow(page, "Orpheus")).toHaveCount(0);
  });

  test("shows only his Personas with Only mine", async ({ page }) => {
    await page.getByLabel("Pixie registered", { exact: true }).check();
    await page
      .getByRole("combobox", { name: "Which Personas" })
      .selectOption("Only mine");
    // Orpheus is his first Persona, so he has it from the start
    await expect(personaRows(page)).toHaveCount(2);
    await expect(personaRows(page).nth(0)).toContainText("Orpheus");
    await expect(personaRows(page).nth(1)).toContainText("Pixie");
  });
});

test.describe("the Personas list on a narrow screen", () => {
  // without smooth scrolling, the page holds still while its boxes are measured
  test.use({ viewport: { width: 500, height: 900 }, reducedMotion: "reduce" });

  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("sets the dropdowns side by side above a full-width search", async ({
    page,
  }) => {
    const arcana = await page
      .getByRole("combobox", { name: "Arcana" })
      .boundingBox();
    const which = await page
      .getByRole("combobox", { name: "Which Personas" })
      .boundingBox();
    const search = await page.getByRole("searchbox").boundingBox();
    const list = await page.getByRole("table").boundingBox();
    expect(which.y).toBe(arcana.y);
    expect(which.width).toBeCloseTo(arcana.width, 0);
    expect(arcana.width + which.width).toBeGreaterThan(list.width * 0.9);
    expect(search.y).toBeGreaterThan(arcana.y + arcana.height);
    expect(search.width).toBeGreaterThanOrEqual(list.width);
  });
});

test.describe("Pixie, marked in the list and on its page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("its page shows it registered from the list", async ({ page }) => {
    await page.getByLabel("Pixie registered", { exact: true }).check();
    await page.getByRole("link", { name: "Pixie", exact: true }).click();
    await expect(page.getByLabel("Registered in my compendium")).toBeChecked();
    await expect(page.getByLabel("Carrying it now")).not.toBeChecked();
  });

  test("the list shows it carried from its page", async ({ page }) => {
    await page.getByRole("link", { name: "Pixie", exact: true }).click();
    await page.getByLabel("Carrying it now").check();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    await expect(
      page.getByLabel("Pixie carrying", { exact: true }),
    ).toBeChecked();
    await expect(
      page.getByLabel("Pixie registered", { exact: true }),
    ).not.toBeChecked();
  });

  test("I have this Persona marks it registered and carried", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Pixie", exact: true }).click();
    await page.getByRole("button", { name: "I have this Persona" }).click();
    await expect(page.getByLabel("Registered in my compendium")).toBeChecked();
    await expect(page.getByLabel("Carrying it now")).toBeChecked();
  });
});

test.describe("12 Personas marked carrying, the most he can carry", () => {
  // you can carry 12 at most (data/carry_limit.json)
  const overLimit = (page) => page.getByText(/^You've marked \d+ Personas/);

  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
    // Orpheus is his first Persona, so he carries it from the start
    for (const name of [
      "Pixie",
      "Apsaras",
      "Nekomata",
      "Angel",
      "Silky",
      "Ara Mitama",
      "Forneus",
      "Omoikane",
      "Lilim",
      "Jack Frost",
      "Onmoraki",
    ])
      await page.getByLabel(`${name} carrying`, { exact: true }).check();
  });

  test("the list doesn't warn at the limit", async ({ page }) => {
    await expect(overLimit(page)).toBeHidden();
  });

  test("the list warns at 13", async ({ page }) => {
    await page.getByLabel("Chimera carrying", { exact: true }).check();
    await expect(overLimit(page)).toHaveText(
      "You've marked 13 Personas as carrying; you can carry 12 at most.",
    );
  });

  test("the warning goes when one is unchecked", async ({ page }) => {
    await page.getByLabel("Chimera carrying", { exact: true }).check();
    await page.getByLabel("Pixie carrying", { exact: true }).uncheck();
    await expect(overLimit(page)).toBeHidden();
  });

  test("Chimera's page warns once it's carried", async ({ page }) => {
    await page.getByRole("link", { name: "Chimera", exact: true }).click();
    await page.getByLabel("Carrying it now").check();
    await expect(overLimit(page)).toHaveText(
      "You've marked 13 Personas as carrying; you can carry 12 at most.",
    );
  });
});

test.describe("Jack Frost's page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#p/jack-frost`);
  });

  test("shows its Arcana and level", async ({ page }) => {
    // data/comp/magician.json
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Magician" })).toBeVisible();
    await expect(
      main.getByText("Lv 8", { exact: true }).filter({ visible: true }),
    ).toBeVisible();
  });

  test("shows its weakness and what it nulls", async ({ page }) => {
    // data/comp/magician.json: fire weak, ice null
    await expect(page.getByRole("img", { name: "Fire: Weak" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Ice: Null" })).toBeVisible();
  });

  test("lists the skills it learns, at their levels", async ({ page }) => {
    // data/comp/magician.json; the two at its base level 8 show as Base
    await expect(page.getByRole("row")).toContainText(
      [
        "Base Bufu",
        "Base Pulinpa",
        "10 Mabufu",
        "11 Sonic Punch",
        "12 Freeze Boost",
        "13 Ice Boost",
      ],
      { useInnerText: true },
    );
  });

  test("lists recipes that make it", async ({ page }) => {
    // Omoikane + Pixie: Game8's recipe (data/check/recipes_sample.json);
    // Apsaras + Silky: the schedule's 4/21 fusion (src/schedule.txt)
    const recipes = page.getByRole("listitem");
    await expect(recipes.filter({ hasText: "Omoikane + Pixie" })).toBeVisible();
    await expect(recipes.filter({ hasText: "Apsaras + Silky" })).toBeVisible();
  });

  test("lists what it fuses into", async ({ page }) => {
    // the schedule fuses Omoikane from Jack Frost + Angel on 4/21
    // (src/schedule.txt); Omoikane is Hierophant, Lv 7
    // (data/comp/hierophant.json)
    const omoikane = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("link", { name: "Omoikane" }) })
      .filter({ hasText: "Hierophant · Lv 7" });
    await expect(omoikane).toContainText("Angel");
  });
});

test.describe("Personas the schedule hands him", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(builtPage);
  });

  test("Pixie checked off on 4/21 is registered and carried", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await expect(
      page.getByLabel("Pixie registered", { exact: true }),
    ).toBeChecked();
    await expect(
      page.getByLabel("Pixie carrying", { exact: true }),
    ).toBeChecked();
  });

  test("Silky checked off on 4/21 is registered", async ({ page }) => {
    // Jack Frost from Silky + Apsaras on 4/21 puts Silky on its Have card
    // (src/schedule.txt)
    await page.getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.goto(`${builtPage}#p/silky`);
    await expect(page.getByLabel("Registered in my compendium")).toBeChecked();
  });

  test("Pixie's page says the schedule set its marks", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.goto(`${builtPage}#p/pixie`);
    // Have Ara Mitama, Omoikane, Pixie and Forneus is a 4/21 line
    // (src/schedule.txt)
    await expect(
      page.getByText(
        "Set from the schedule: you checked off the line that gets it (4/21).",
      ),
    ).toBeVisible();
  });

  test("Pixie is neither once Have these 7 Personas is unchecked", async ({
    page,
  }) => {
    const have = page.getByRole("checkbox", { name: "Have these 7 Personas" });
    await have.check();
    await have.uncheck();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await expect(
      page.getByLabel("Pixie registered", { exact: true }),
    ).not.toBeChecked();
    await expect(
      page.getByLabel("Pixie carrying", { exact: true }),
    ).not.toBeChecked();
  });

  test("Jack Frost fused into Omoikane stays registered", async ({ page }) => {
    // 4/21: Jack Frost from Silky + Apsaras, then Omoikane from Jack Frost +
    // Angel (src/schedule.txt)
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    for (const ingredient of ["Silky", "Apsaras", "Angel"])
      await page
        .getByLabel(`${ingredient} registered`, { exact: true })
        .check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    const fuseCard = page.getByRole("group", { name: "Fuse 2 Personas" });
    await fuseCard.getByRole("checkbox", { name: "Jack Frost Lv 8" }).check();
    await fuseCard.getByRole("checkbox", { name: "Omoikane Lv 7" }).check();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await expect(
      page.getByLabel("Jack Frost registered", { exact: true }),
    ).toBeChecked();
    await expect(
      page.getByLabel("Jack Frost carrying", { exact: true }),
    ).not.toBeChecked();
  });

  test("keeps his own mark over the schedule's after a reload", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByLabel("Pixie carrying", { exact: true }).uncheck();
    await page.reload();
    await expect(
      page.getByLabel("Pixie carrying", { exact: true }),
    ).not.toBeChecked();
    await expect(
      page.getByLabel("Pixie registered", { exact: true }),
    ).toBeChecked();
  });

  test("follows the schedule again once his mark matches it", async ({
    page,
  }) => {
    const have = page.getByRole("checkbox", { name: "Have these 7 Personas" });
    await have.check();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    const carrying = page.getByLabel("Pixie carrying", { exact: true });
    await carrying.uncheck();
    await carrying.check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    await have.uncheck();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await expect(carrying).not.toBeChecked();
  });

  test("keeps the schedule's marks when he types its level", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.goto(`${builtPage}#p/pixie`);
    await page.getByLabel("Level", { exact: true }).fill("5");
    await page.getByLabel("Level", { exact: true }).press("Enter");
    await page.reload();
    await expect(page.getByLabel("Carrying it now")).toBeChecked();
  });
});

test.describe("Personas he registered, in his plans", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
  });

  test("5/13's Hanged Man hangout brings the Inugami he registered", async ({
    page,
  }) => {
    await page.getByLabel("Inugami registered", { exact: true }).check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    // 5/13: Maiko → Hanged Man 2 (src/schedule.txt); Inugami is a Hanged Man
    // Persona at Lv 10 (data/comp/hanged-man.json)
    await expect(
      day(page, "5/13").getByRole("link", { name: /^Bring/ }),
    ).toContainText("Inugami · Lv 10 · summon it");
  });

  test("the builder summons the Pixie he registered", async ({ page }) => {
    await page.getByLabel("Pixie registered", { exact: true }).check();
    await page.getByRole("link", { name: "Fuse", exact: true }).click();
    const builder = page.getByRole("region", { name: "Builder" });
    await builder.getByLabel("Target").fill("Jack Frost");
    await builder.getByLabel("Target").press("Tab");
    // Pixie's compendium price, ¥2,169 (data/check/recipes_sample.json)
    await expect(
      builder.getByRole("row", { name: "Summon Pixie ¥2,169 est." }).first(),
    ).toBeVisible();
  });
});

test.describe("story locks", () => {
  const locked = (page) => page.getByText(/^Locked: /);

  test("an owned DLC pack lists its Personas", async ({ page }) => {
    await page.goto(`${builtPage}#personas`);
    await expect(personaRow(page, "Arsene")).toHaveCount(0);
    const settings = await openSettings(page);
    // Arsene comes in Persona 5 Royal Persona Set 1 (data/dlc.json)
    await settings.getByLabel(/^Persona 5 Royal Persona Set 1/).check();
    await settings.getByRole("button", { name: "Close" }).click();
    await expect(personaRow(page, "Arsene")).toBeVisible();
  });

  test("Elizabeth's request #77 done unlocks Hua Po", async ({ page }) => {
    await page.goto(`${builtPage}#p/hua-po`);
    await expect(locked(page)).toBeVisible();
    const settings = await openSettings(page);
    // request #77's reward, the Small Cheongsam, unlocks Hua Po
    // (data/rules.md, data/comp/magician.json)
    await settings.getByLabel(/^#77 Small Cheongsam/).check();
    await settings.getByRole("button", { name: "Close" }).click();
    await expect(locked(page)).toBeHidden();
  });

  test("Magician rank 10 checked off unlocks Futsunushi", async ({ page }) => {
    await page.goto(`${builtPage}#p/futsunushi`);
    await expect(locked(page)).toBeVisible();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    // 11/13: Kenji → Magician 10 (src/schedule.txt); Futsunushi needs
    // Magician rank 10 (data/comp/magician.json)
    await page.getByLabel("Kenji → Magician 10").check();
    await page.goto(`${builtPage}#p/futsunushi`);
    await expect(locked(page)).toBeHidden();
  });

  test("the floor past its guardian unlocks Decarabia", async ({ page }) => {
    await page.goto(`${builtPage}#p/decarabia`);
    await expect(locked(page)).toBeVisible();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    // Decarabia needs the Pentagram Stone from the 143F guardian
    // (data/comp/fool.json); the schedule's next floor is 144 on 9/22
    // (src/schedule.txt)
    await page.getByLabel("Reach floor 144").check();
    await page.goto(`${builtPage}#p/decarabia`);
    await expect(locked(page)).toBeHidden();
  });
});
