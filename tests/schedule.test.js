const fs = require("node:fs");
const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");
const { rankLines } = require("./rank_lines");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");
const socialStats = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, "..", "data", "social_stats.json"),
    "utf8",
  ),
);

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T20:00:00") });
  await page.goto(pathToFileURL(builtPage).href);
  await page.clock.pauseAt(new Date("2026-12-14T20:00:10"));
});

// Have Ara Mitama, Omoikane, Pixie and Forneus, and the Personas the next
// line fuses from, on 4/21 (src/schedule.txt)
const haveCard = (page) =>
  page.getByRole("group", { name: "Have these 7 Personas" });

// Fuse Jack Frost ..., then Omoikane ... on 4/21 (src/schedule.txt)
const fuseCard = (page) => page.getByRole("group", { name: "Fuse 2 Personas" });

test.describe("a new game", () => {
  test("shrinks a line's text when it's checked off", async ({ page }) => {
    const text = page.getByText("Tartarus tutorial");
    const before = await text.evaluate((e) => getComputedStyle(e).fontSize);
    await page.getByLabel("Tartarus tutorial").check();
    const after = await text.evaluate((e) => getComputedStyle(e).fontSize);
    expect(parseFloat(after)).toBeLessThan(parseFloat(before));
  });

  test("keeps a checked-off line for 2 seconds", async ({ page }) => {
    await page.getByLabel("Tartarus tutorial").check();
    await page.clock.runFor(1900);
    await expect(page.getByText("Tartarus tutorial")).toBeVisible();
  });

  test("keeps a line unchecked within its 2 seconds", async ({ page }) => {
    const line = page.getByLabel("Tartarus tutorial");
    await line.check();
    await page.clock.runFor(1000);
    await line.uncheck();
    await page.clock.runFor(2500);
    await expect(line).not.toBeChecked();
    await expect(page.getByText("Tartarus tutorial")).toBeVisible();
  });

  test("keeps a line checked off ahead of Now in place", async ({ page }) => {
    await page.getByLabel("Skip weapons, save money for the arcade").check();
    await page.clock.runFor(2500);
    await expect(page.getByText("Skip weapons")).toBeVisible();
  });

  test("leaves Now on the first open line when a later one is checked off", async ({
    page,
  }) => {
    await page.getByLabel("Skip weapons, save money for the arcade").check();
    await page.clock.runFor(2500);
    await expect(page.locator("#where")).toHaveText("4/18 ~ Evening");
  });

  test("checks off Have these 7 Personas with its last Persona", async ({
    page,
  }) => {
    const have = page.getByRole("checkbox", { name: "Have these 7 Personas" });
    await page.getByRole("checkbox", { name: "Ara Mitama Lv 6" }).check();
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.getByRole("checkbox", { name: "Forneus Lv 7" }).check();
    await page.getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.getByRole("checkbox", { name: "Apsaras Lv 2" }).check();
    await page.getByRole("checkbox", { name: "Angel Lv 4" }).check();
    await expect(have).not.toBeChecked();
    await haveCard(page)
      .getByRole("checkbox", { name: "Omoikane Lv 7" })
      .check();
    await expect(have).toBeChecked();
  });

  test("unchecks the Personas with Have these 7 Personas", async ({ page }) => {
    const have = page.getByRole("checkbox", { name: "Have these 7 Personas" });
    const pixie = page.getByRole("checkbox", { name: "Pixie Lv 2" });
    await pixie.check();
    await have.check();
    await have.uncheck();
    await expect(pixie).not.toBeChecked();
  });

  test("checks off Omoikane on both of 4/21's Persona cards at once", async ({
    page,
  }) => {
    await haveCard(page)
      .getByRole("checkbox", { name: "Omoikane Lv 7" })
      .check();
    await expect(
      fuseCard(page).getByRole("checkbox", { name: "Omoikane Lv 7" }),
    ).toBeChecked();
  });

  test("keeps a Persona's box where it was when it's checked off", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 500, height: 900 });
    const topInLine = (e) =>
      e.getBoundingClientRect().top -
      e.closest("label").getBoundingClientRect().top;
    const box = haveCard(page)
      .locator("label", { hasText: "Pixie" })
      .locator(".box");
    const before = await box.evaluate(topInLine);
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    expect(await box.evaluate(topInLine)).toBe(before);
  });

  test("folds Pixie once Silky, checked off after it, is unchecked", async ({
    page,
  }) => {
    const silky = haveCard(page).getByRole("checkbox", { name: "Silky Lv 5" });
    await haveCard(page).getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.clock.runFor(1000);
    await silky.check();
    await page.clock.runFor(1300);
    await silky.uncheck();
    await expect(haveCard(page).getByText("Pixie")).toBeHidden();
    await expect(
      haveCard(page).getByRole("button", { name: "Show done: 1 Persona" }),
    ).toBeVisible();
  });

  test("leaves the schedule's recipes off the fusion lines", async ({
    page,
  }) => {
    await expect(fuseCard(page)).not.toContainText(" from ");
  });

  test("says nothing about registering before a fusion", async ({ page }) => {
    await expect(
      page.getByText("Register each Persona before you fuse it away"),
    ).toHaveCount(0);
  });

  test("leaves what a fusion line needs off the line", async ({ page }) => {
    await expect(fuseCard(page)).not.toContainText("Needs");
  });

  test("lists the Personas 4/21's fusions start from on its Have card", async ({
    page,
  }) => {
    // Jack Frost from Silky + Apsaras, then Omoikane from Jack Frost + Angel
    // (src/schedule.txt); Silky Lv 5 (data/comp/lovers.json), Apsaras Lv 2
    // (data/comp/priestess.json), Angel Lv 4 (data/comp/justice.json)
    const have = haveCard(page);
    await expect(
      have.getByRole("checkbox", { name: "Silky Lv 5" }),
    ).toBeVisible();
    await expect(
      have.getByRole("checkbox", { name: "Apsaras Lv 2" }),
    ).toBeVisible();
    await expect(
      have.getByRole("checkbox", { name: "Angel Lv 4" }),
    ).toBeVisible();
  });

  test("lets Jack Frost be checked off once Silky and Apsaras are", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.getByRole("checkbox", { name: "Apsaras Lv 2" }).check();
    await expect(
      page.getByRole("checkbox", { name: "Jack Frost Lv 8" }),
    ).toBeEnabled();
  });

  test("keeps Jack Frost from being checked off until Silky and Apsaras are his", async ({
    page,
  }) => {
    // Jack Frost from Silky + Apsaras on 4/21 (src/schedule.txt)
    const jackFrost = page.getByRole("checkbox", { name: "Jack Frost Lv 8" });
    await expect(jackFrost).toBeDisabled();
    await expect(jackFrost).toHaveAccessibleDescription(
      "Needs Silky and Apsaras",
    );
  });

  test("lets Jack Frost be checked off when he already has it", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByLabel("Jack Frost registered", { exact: true }).check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    await expect(
      page.getByRole("checkbox", { name: "Jack Frost Lv 8" }),
    ).toBeEnabled();
  });

  test("keeps 5/2's Valkyrie from being checked off until Forneus and Omoikane are his", async ({
    page,
  }) => {
    // Velvet Room: fuse Valkyrie (Forneus + Omoikane) on 5/2 (src/schedule.txt)
    const valkyrie = page.getByRole("checkbox", {
      name: "Velvet Room: fuse Valkyrie",
    });
    await expect(valkyrie).toBeDisabled();
    await expect(valkyrie).toHaveAccessibleDescription(
      "Needs Forneus and Omoikane",
    );
  });

  test("lets 5/2's Valkyrie be checked off once he has 4/21's Personas", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Have these 7 Personas" }).check();
    await page.clock.runFor(2500);
    await expect(
      page.getByRole("checkbox", { name: "Velvet Room: fuse Valkyrie" }),
    ).toBeEnabled();
  });

  test("marks Automatic event → Magician 1 as Story", async ({ page }) => {
    const line = page.locator("label", { hasText: "Automatic event" });
    await expect(line.getByText("Story", { exact: true })).toBeVisible();
  });

  test("keeps Magician on Automatic event → Magician 1", async ({ page }) => {
    const line = page.locator("label", { hasText: "Automatic event" });
    await expect(line.getByText("Magician", { exact: true })).toBeVisible();
  });

  test("marks 4/18's Story event → Fool 1 as Story", async ({ page }) => {
    const april18 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/18" }),
    });
    const line = april18.locator("label", { hasText: "→ Fool 1" });
    await expect(line.getByText("Story", { exact: true })).toBeVisible();
  });

  test("tags every Social Link rank line with its Arcana", async ({ page }) => {
    for (const { arcana, date, text } of rankLines) {
      const day = page.locator("section.day", {
        has: page.getByRole("heading", { name: new RegExp(`^${date} `) }),
      });
      const line = day.locator("label", { hasText: text });
      await expect(line.getByText(arcana, { exact: true })).toBeVisible();
    }
  });

  test("tags 4/29's Dorm computer line Dorm, then its software's stat", async ({
    page,
  }) => {
    const { stat } = socialStats.software["Digital Cram School"];
    const line = page.locator("label", {
      hasText: "Dorm computer: Digital Cram School",
    });
    await expect(line.locator(".tag")).toHaveText(["Dorm", stat]);
  });

  test("tags 4/27's Class answer School, then its stat", async ({ page }) => {
    const { stat } = socialStats.class["Class answer"];
    const april27 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/27" }),
    });
    const line = april27.locator("label", { hasText: "Class answer: A" });
    await expect(line.locator(".tag")).toHaveText(["School", stat]);
  });

  test("leaves Muscle Boot Camp's Dorm computer line without a stat", async ({
    page,
  }) => {
    const line = page.locator("label", {
      hasText: "Dorm computer: Muscle Boot Camp",
    });
    await expect(line).toBeVisible();
    await expect(line.getByText(/^(Academics|Charm|Courage)$/)).toHaveCount(0);
  });

  test("leaves Karaoke solo unmarked", async ({ page }) => {
    const line = page.locator("label", { hasText: "Karaoke solo" });
    await expect(line.getByText("Story", { exact: true })).toHaveCount(0);
  });

  test("never says ticked, on any tab", async ({ page }) => {
    for (const tab of ["Social", "Personas", "Fuse", "Schedule"])
      await page.getByRole("link", { name: tab, exact: true }).click();
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    const text = await page.locator("body > :not(script)").allTextContents();
    expect(text.join(" ")).not.toMatch(/\bticked\b/i);
  });
});

test.describe("Silky and Apsaras registered", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByLabel("Silky registered", { exact: true }).check();
    await page.getByLabel("Apsaras registered", { exact: true }).check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
  });

  test("lets Jack Frost be checked off", async ({ page }) => {
    await expect(
      page.getByRole("checkbox", { name: "Jack Frost Lv 8" }),
    ).toBeEnabled();
  });

  test("names only Jack Frost on its line", async ({ page }) => {
    await expect(
      fuseCard(page).getByRole("checkbox", {
        name: "Jack Frost Lv 8",
        exact: true,
      }),
    ).toHaveCount(1);
  });

  test("leaves Omoikane needing Angel once Jack Frost is checked off", async ({
    page,
  }) => {
    // Omoikane from Jack Frost + Angel on 4/21 (src/schedule.txt)
    await page.getByRole("checkbox", { name: "Jack Frost Lv 8" }).check();
    const omoikane = fuseCard(page).getByRole("checkbox", {
      name: "Omoikane Lv 7",
    });
    await expect(omoikane).toBeDisabled();
    await expect(omoikane).toHaveAccessibleDescription("Needs Angel");
  });

  test("lets Omoikane be checked off once Jack Frost is and Angel is his", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Jack Frost Lv 8" }).check();
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByLabel("Angel registered", { exact: true }).check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    await expect(
      fuseCard(page).getByRole("checkbox", { name: "Omoikane Lv 7" }),
    ).toBeEnabled();
  });

  test("folds Jack Frost out of its card once it's checked off", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Jack Frost Lv 8" }).check();
    await page.clock.runFor(2500);
    await expect(fuseCard(page).getByText("Jack Frost")).toBeHidden();
  });

  test("lets the card's box fuse both once Angel is his too", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByLabel("Angel registered", { exact: true }).check();
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    await expect(
      fuseCard(page).getByRole("checkbox", { name: "Fuse 2 Personas" }),
    ).toBeEnabled();
  });
});

test.describe("Silky checked off on 4/21's Have card", () => {
  test.beforeEach(async ({ page }) => {
    await haveCard(page).getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.clock.runFor(2500);
  });

  test("folds Silky out of the card", async ({ page }) => {
    await expect(haveCard(page).getByText("Silky")).toBeHidden();
  });

  test("says on the card that 1 Persona folded", async ({ page }) => {
    await expect(
      haveCard(page).getByRole("button", { name: "Show done: 1 Persona" }),
    ).toBeVisible();
  });

  test("puts the card's Show done button beside its title's last row", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 500, height: 900 });
    const lastRow = await haveCard(page)
      .getByText("Have these 7 Personas")
      .evaluate((e) => [...e.getClientRects()].at(-1).toJSON());
    const button = await haveCard(page)
      .getByRole("button", { name: "Show done: 1 Persona" })
      .boundingBox();
    const buttonMiddle = button.y + button.height / 2;
    expect(buttonMiddle).toBeGreaterThan(lastRow.top);
    expect(buttonMiddle).toBeLessThan(lastRow.bottom);
    expect(button.x).toBeGreaterThan(lastRow.right);
  });

  test("keeps the card's other Personas", async ({ page }) => {
    // the rest of 4/21's Have card (src/schedule.txt), levels from data/comp/
    const others = [
      "Ara Mitama Lv 6",
      "Pixie Lv 2",
      "Forneus Lv 7",
      "Omoikane Lv 7",
      "Apsaras Lv 2",
      "Angel Lv 4",
    ];
    for (const name of others)
      await expect(
        haveCard(page).getByRole("checkbox", { name }),
      ).toBeVisible();
  });

  test("shows Silky again from the card's Show done button", async ({
    page,
  }) => {
    await haveCard(page)
      .getByRole("button", { name: "Show done: 1 Persona" })
      .click();
    await expect(haveCard(page).getByText("Silky")).toBeVisible();
    await expect(
      haveCard(page).getByRole("button", { name: "Hide done" }),
    ).toBeVisible();
  });

  test("lets Silky be unchecked once it's shown again", async ({ page }) => {
    const silky = haveCard(page).getByRole("checkbox", { name: "Silky Lv 5" });
    await haveCard(page)
      .getByRole("button", { name: "Show done: 1 Persona" })
      .click();
    await silky.uncheck();
    await page.clock.runFor(2500);
    await expect(silky).not.toBeChecked();
    await expect(haveCard(page).getByText("Silky")).toBeVisible();
  });
});

test.describe("4/9's Story battle unchecked", () => {
  test.beforeEach(async ({ page }) => {
    const settings = page.getByRole("button", { name: "Settings" });
    const close = page.getByRole("button", { name: "Close" });
    const showDoneDays = page.getByLabel("Show done days");
    const april9 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/9" }),
    });
    await settings.click();
    await showDoneDays.check();
    await close.click();
    await april9.getByLabel("Story battle").uncheck();
    await settings.click();
    await showDoneDays.uncheck();
    await close.click();
  });

  test("folds 4/9 away once Story battle is checked off", async ({ page }) => {
    const april9 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/9" }),
    });
    await april9.getByLabel("Story battle").check();
    await page.clock.runFor(2500);
    await expect(april9).toBeHidden();
  });
});

test.describe("everything through 4/20 checked off", () => {
  test.beforeEach(async ({ page }) => {
    const day = (date) =>
      page.locator("section.day", {
        has: page.getByRole("heading", { name: date }),
      });
    await day("4/18").getByLabel("Story event → Fool 1").check();
    await day("4/20").getByLabel("Story event → Fool 2").check();
    await page.getByLabel("Tartarus tutorial").check();
    await page.clock.runFor(2500);
  });

  test("moves Now to 4/21's afternoon", async ({ page }) => {
    await expect(page.locator("#where")).toHaveText("4/21 ~ Afternoon");
  });

  test("shows Afternoon in the bar as 4/21's card labels it", async ({
    page,
  }) => {
    const look = (e) => {
      const { color, textTransform } = getComputedStyle(e);
      return { color, textTransform };
    };
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    const inBar = page.locator("#where").getByText("Afternoon");
    const onCard = april21.getByText("Afternoon", { exact: true });
    expect(await inBar.evaluate(look)).toEqual(await onCard.evaluate(look));
  });

  test("folds 4/20 away", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "4/20" })).toBeHidden();
  });

  test("shows 4/20 again with Show done days", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByLabel("Show done days").check();
    await expect(page.getByRole("heading", { name: "4/20" })).toBeVisible();
  });

  test("goes from the Guide to 4/21 from where you are", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page.keyboard.press("End");
    await page.getByRole("button", { name: "Go to where you are now" }).click();
    await expect(page.getByRole("heading", { name: "4/21" })).toBeInViewport();
  });

  test("goes from Social to 4/21 by tapping where you are", async ({
    page,
  }) => {
    const whereYouAre = page.getByRole("button", {
      name: "Go to where you are now",
    });
    await expect(whereYouAre).toHaveText("4/21 ~ Afternoon");
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await whereYouAre.click();
    await expect(page.getByRole("heading", { name: "4/21" })).toBeInViewport();
  });

  test("puts where you are above the tabs on a narrow screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 500, height: 900 });
    const whereYouAre = await page
      .getByRole("button", { name: "Go to where you are now" })
      .boundingBox();
    const schedule = await page
      .getByRole("link", { name: "Schedule", exact: true })
      .boundingBox();
    expect(whereYouAre.y + whereYouAre.height).toBeLessThan(schedule.y);
  });

  test("keeps an evening line checked off ahead of Now in place", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Go to Tartarus").check();
    await page.clock.runFor(2500);
    await expect(april21.getByText("Go to Tartarus")).toBeVisible();
  });

  test("crosses out a line checked off ahead of Now", async ({ page }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Go to Tartarus").check();
    await page.clock.runFor(2500);
    const decoration = await april21
      .getByText("Go to Tartarus")
      .evaluate((e) => getComputedStyle(e).textDecorationLine);
    expect(decoration).toBe("line-through");
  });

  test("shows a line checked off ahead of Now smaller than an open line", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Go to Tartarus").check();
    await page.clock.runFor(2500);
    const open = await april21
      .getByText("Stay awake in class")
      .evaluate((e) => getComputedStyle(e).fontSize);
    const ahead = await april21
      .getByText("Go to Tartarus")
      .evaluate((e) => getComputedStyle(e).fontSize);
    expect(parseFloat(ahead)).toBeLessThan(parseFloat(open));
  });

  test("folds a line checked off ahead once the lines before it are done", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Skip weapons, save money for the arcade").check();
    await april21.getByLabel("Stay awake in class").check();
    await page.clock.runFor(2500);
    await expect(april21.getByText("Skip weapons")).toBeHidden();
    await expect(
      april21.getByRole("button", { name: "Show done: Afternoon, 1 line" }),
    ).toBeVisible();
  });

  test("folds an evening line checked off ahead once after school is done", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Go to Tartarus").check();
    await april21.getByLabel("Stay awake in class").check();
    await april21.getByLabel("Skip weapons, save money for the arcade").check();
    await april21.getByLabel("Buy Weird Takoyaki at Octopia").check();
    await april21.getByLabel("Arcade: House of the Deceased").check();
    await page.clock.runFor(2500);
    await expect(april21.getByText("Go to Tartarus")).toBeHidden();
    await expect(
      april21.getByRole("button", {
        name: "Show done: Afternoon, After school, Evening",
      }),
    ).toBeVisible();
  });

  test("keeps a day checked off ahead of Now from folding", async ({
    page,
  }) => {
    const april24 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/24" }),
    });
    await april24.getByLabel("Kazushi (2, Any, Any) → Chariot 2").check();
    await april24.getByLabel("Yuko (1, 1, Any) → Strength 1").check();
    await april24.getByLabel("Arcade: House of the Deceased").check();
    await page.clock.runFor(2500);
    await expect(page.getByRole("heading", { name: "4/24" })).toBeVisible();
  });

  test("shows a day's finished lines again from its Show done button", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Stay awake in class").check();
    await page.clock.runFor(2500);
    await april21.getByRole("button", { name: "Show done: Afternoon" }).click();
    await expect(april21.getByText("Stay awake in class")).toBeVisible();
    await expect(
      april21.getByRole("button", { name: "Hide done" }),
    ).toBeVisible();
  });

  test("folds Stay awake in class once Skip weapons, checked off after it, is unchecked", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    const skipWeapons = april21.getByLabel(
      "Skip weapons, save money for the arcade",
    );
    await april21.getByLabel("Stay awake in class").check();
    await page.clock.runFor(1000);
    await skipWeapons.check();
    await page.clock.runFor(1300);
    await skipWeapons.uncheck();
    await expect(april21.getByText("Stay awake in class")).toBeHidden();
    await expect(
      april21.getByRole("button", { name: "Show done: Afternoon" }),
    ).toBeVisible();
  });

  test("leaves 4/21's Show done button alone when a card's opens", async ({
    page,
  }) => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april21.getByLabel("Stay awake in class").check();
    await haveCard(page).getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.clock.runFor(2500);
    await haveCard(page)
      .getByRole("button", { name: "Show done: 1 Persona" })
      .click();
    await expect(
      april21.getByRole("button", { name: "Show done: Afternoon" }),
    ).toBeVisible();
  });

  test("asks for a second tap before Start over", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: "Start over" }).click();
    await expect(
      page.getByRole("button", { name: "Tap again to confirm" }),
    ).toBeVisible();
    await expect(page.locator("#where")).toHaveText("4/21 ~ Afternoon");
  });

  test("starts over at 4/18's evening", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: "Start over" }).click();
    await page.getByRole("button", { name: "Tap again to confirm" }).click();
    await expect(page.locator("#where")).toHaveText("4/18 ~ Evening");
  });
});
