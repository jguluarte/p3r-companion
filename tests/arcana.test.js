const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T20:00:00") });
  await page.goto(pathToFileURL(builtPage).href);
  await page.clock.pauseAt(new Date("2026-12-14T20:00:10"));
});

test.describe("a new game, on the Arcana tab", () => {
  let magician;

  test.beforeEach(async ({ page }) => {
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    magician = page.getByRole("region", { name: "Magician" });
  });

  test("names Kenji as the Magician's Social Link", async () => {
    // "Kenji (3, 1) → Magician 2" on 5/26 (src/schedule.txt)
    await expect(magician).toContainText("Kenji");
  });

  test("starts the Magician at rank 0", async ({ page }) => {
    await expect(magician).toContainText("Rank 0/10");
    await expect(
      page.getByRole("link", { name: "Magician 0/10" }),
    ).toBeVisible();
  });

  test("lists the Magician's Personas, lowest level first", async () => {
    // the Magician list in data/arcana_list.json
    await expect(magician.getByRole("link")).toContainText([
      "Nekomata",
      "Jack Frost",
      "Jack-o'-Lantern",
      "Hua Po",
      "Sati",
      "Orobas",
      "Rangda",
      "Surt",
      "Futsunushi",
    ]);
  });

  test("gives Parvati's recipe on the Priestess card", async ({ page }) => {
    // Parvati in data/special.json
    await expect(page.getByRole("region", { name: "Priestess" })).toContainText(
      "Parvati = Sati + Sarasvati + Dakini",
    );
  });

  test("lists the days the Magician ranks up next", async () => {
    // Kenji's lines for Magician 2 to 10 (src/schedule.txt); rank 1 on 4/22
    // is an automatic event
    await expect(magician).toContainText(
      "5/26, 5/28, 5/29, 6/11, 6/16, 9/25 and 3 more",
    );
  });

  test("goes to the Magician card from its rank", async ({ page }) => {
    await page.getByRole("link", { name: "Magician 0/10" }).click();
    await expect(magician.getByRole("heading")).toBeInViewport();
  });

  test("colours the Magician the same on every tab", async ({ page }) => {
    const colour = (text) => text.evaluate((e) => getComputedStyle(e).color);
    const onArcana = await colour(magician.getByRole("heading"));
    await magician
      .getByRole("link", { name: "Jack Frost", exact: true })
      .click();
    const onPersona = await colour(
      page.getByRole("heading", { name: "Jack Frost", level: 2 }),
    );
    await page.getByRole("link", { name: "Schedule", exact: true }).click();
    const onSchedule = await colour(
      page
        .locator("label", { hasText: "Kenji (3, 1) → Magician 2" })
        .getByText("Magician", { exact: true }),
    );
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    const onGuide = await colour(
      page
        .getByRole("row", { name: /Futsunushi/ })
        .getByText("Magician", { exact: true }),
    );
    expect([onPersona, onSchedule, onGuide]).toEqual([
      onArcana,
      onArcana,
      onArcana,
    ]);
  });
});

test.describe("Magician rank 2 checked off on the Schedule", () => {
  let magician;

  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Automatic event → Magician 1").check();
    await page.getByLabel("Kenji (3, 1) → Magician 2").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    magician = page.getByRole("region", { name: "Magician" });
  });

  test("shows rank 2 on the Magician card", async ({ page }) => {
    await expect(magician).toContainText("Rank 2/10");
    await expect(
      page.getByRole("link", { name: "Magician 2/10" }),
    ).toBeVisible();
  });

  test("moves the Magician's next days on to 5/28", async () => {
    await expect(magician).toContainText(
      "5/28, 5/29, 6/11, 6/16, 9/25, 10/1 and 2 more",
    );
  });
});

test.describe("Magician rank 2 checked off, then unchecked", () => {
  let magician;

  test.beforeEach(async ({ page }) => {
    const rank2 = page.getByLabel("Kenji (3, 1) → Magician 2");
    await page.getByLabel("Automatic event → Magician 1").check();
    await rank2.check();
    await page.clock.runFor(2500);
    await rank2.uncheck();
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    magician = page.getByRole("region", { name: "Magician" });
  });

  test("drops the Magician back to rank 1", async () => {
    await expect(magician).toContainText("Rank 1/10");
  });
});

test.describe("the Fool's ranks 1 and 2 checked off on the Schedule", () => {
  let fool;

  test.beforeEach(async ({ page }) => {
    const day = (date) =>
      page.locator("section.day", {
        has: page.getByRole("heading", { name: date }),
      });
    await day("4/18").getByLabel("Story event → Fool 1").check();
    await day("4/20").getByLabel("Story event → Fool 2").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    fool = page.getByRole("region", { name: "Fool" });
  });

  test("shows rank 2 on the Fool card", async ({ page }) => {
    await expect(fool).toContainText("Rank 2/10");
    await expect(page.getByRole("link", { name: "Fool 2/10" })).toBeVisible();
  });
});

test.describe("the Fool's ranks 1 to 3 checked off on the Schedule", () => {
  let fool;

  test.beforeEach(async ({ page }) => {
    const day = (date) =>
      page.locator("section.day", {
        has: page.getByRole("heading", { name: date }),
      });
    await day("4/18").getByLabel("Story event → Fool 1").check();
    await day("4/20").getByLabel("Story event → Fool 2").check();
    await day("5/9").getByLabel("Story battle → Fool 3").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    fool = page.getByRole("region", { name: "Fool" });
  });

  test("shows rank 3 on the Fool card after 5/9's story battle", async () => {
    // "Story battle → Fool 3" on 5/9 (src/schedule.txt)
    await expect(fool).toContainText("Rank 3/10");
  });
});

test.describe("a story link's rank lines checked off in order", () => {
  const day = (page, date) =>
    page.locator("section.day", {
      has: page.getByRole("heading", { name: date }),
    });

  test("reads each Fool rank on the Arcana tab", async ({ page }) => {
    // the Fool's rank lines (src/schedule.txt); the game skips rank 8
    const lines = [
      ["4/18", "Story event → Fool 1", 1],
      ["4/20", "Story event → Fool 2", 2],
      ["5/9", "Story battle → Fool 3", 3],
      ["7/7", "Story battle → Fool 4", 4],
      ["7/23", "Story event → Fool 5", 5],
      ["11/2", "Story event → Fool 6", 6],
      ["11/4", "Story event → Fool 7", 7],
      ["11/28", "Story event → Fool 9", 9],
      ["12/31", "Story event → Fool 10", 10],
    ];
    for (const [date, line, rank] of lines) {
      await page.getByRole("link", { name: "Schedule", exact: true }).click();
      await day(page, date).getByLabel(line).check();
      await page.clock.runFor(2500);
      await page.getByRole("link", { name: "Arcana", exact: true }).click();
      await expect(
        page.getByRole("link", { name: `Fool ${rank}/10` }),
      ).toBeVisible();
    }
  });

  test("reads each Death rank on the Arcana tab", async ({ page }) => {
    // the Death rank lines (src/schedule.txt); the game skips 2, 4, 7 and 9
    const lines = [
      ["6/12", "Story event → Death 1", 1],
      ["7/12", "Story event → Death 3", 3],
      ["8/7", "Story event → Death 5", 5],
      ["9/12", "Story event → Death 6", 6],
      ["10/6", "Story event → Death 8", 8],
      ["11/4", "Story event → Death 10", 10],
    ];
    for (const [date, line, rank] of lines) {
      await page.getByRole("link", { name: "Schedule", exact: true }).click();
      await day(page, date).getByLabel(line).check();
      await page.clock.runFor(2500);
      await page.getByRole("link", { name: "Arcana", exact: true }).click();
      await expect(
        page.getByRole("link", { name: `Death ${rank}/10` }),
      ).toBeVisible();
    }
  });

  test("reads each Judgement rank on the Arcana tab", async ({ page }) => {
    // the Judgement rank lines (src/schedule.txt); 2 to 10 are all floors
    // of 1/21's Dark Hour
    const lines = [
      ["12/31", "Story event → Judgement 1", 1],
      ["1/21", "Reach floor 227 → Judgement 2", 2],
      ["1/21", "Clear floor 230 → Judgement 3", 3],
      ["1/21", "Clear floor 236 → Judgement 4", 4],
      ["1/21", "Clear floor 241 → Judgement 5", 5],
      ["1/21", "Clear floor 246 → Judgement 6", 6],
      ["1/21", "Clear floor 247 → Judgement 7", 7],
      ["1/21", "Clear floor 253 → Judgement 8", 8],
      ["1/21", "Clear floor 254 → Judgement 9", 9],
      ["1/21", "Reach floor 256 → Judgement 10", 10],
    ];
    for (const [date, line, rank] of lines) {
      await page.getByRole("link", { name: "Schedule", exact: true }).click();
      await day(page, date).getByLabel(line).check();
      await page.clock.runFor(2500);
      await page.getByRole("link", { name: "Arcana", exact: true }).click();
      await expect(
        page.getByRole("link", { name: `Judgement ${rank}/10` }),
      ).toBeVisible();
    }
  });
});

test.describe("a new game's Next Social Links, on the Schedule", () => {
  let nextLinks;

  test.beforeEach(async ({ page }) => {
    nextLinks = page.locator("#upnext").getByRole("link");
  });

  test("lists the next five rank-ups past rank 1", async () => {
    // the first five such lines from 4/18 on (src/schedule.txt)
    await expect(nextLinks).toHaveCount(5);
    await expect(nextLinks).toContainText([
      "Kazushi (2, Any, Any) → Chariot 2",
      "Old couple (1, 1, Any, Any, Any) → Hierophant 2",
      "Kazushi (2, 1) → Chariot 3",
      "Old couple (1, 2, Any, Any, Any, Any) → Hierophant 3",
      "Yuko (1, 2, 1) → Strength 2",
    ]);
  });

  test("dates a rank-up and counts the days to it from Now", async () => {
    // Now is 4/18's evening, and Kazushi's Chariot 2 is on 4/24
    await expect(nextLinks.nth(0)).toContainText("4/24");
    await expect(nextLinks.nth(0)).toContainText("In 6 days");
  });

  test("moves on past a rank-up once it's checked off", async ({ page }) => {
    await page.getByLabel("Kazushi (2, Any, Any) → Chariot 2").check();
    await page.clock.runFor(2500);
    // the sixth such line, on 5/3 (src/schedule.txt), takes the last place
    await expect(nextLinks.nth(0)).toContainText("→ Hierophant 2");
    await expect(nextLinks.nth(4)).toContainText("MMORPG (1, 2) → Hermit 2");
  });
});

test.describe("a new game's Social Link days, on the Schedule", () => {
  const day = (page, date) =>
    page
      .locator("#list section")
      .filter({ has: page.getByRole("heading", { name: date }) });

  test("marks a day with a rank-up for its Arcana", async ({ page }) => {
    // "Kazushi (2, Any, Any) → Chariot 2" on 4/24 (src/schedule.txt)
    await expect(
      day(page, "4/24").getByRole("img", { name: "Chariot rank-up" }),
    ).toBeVisible();
  });

  test("marks each Arcana that ranks up on a day", async ({ page }) => {
    // "Fuuka (1, Any, 1) → Priestess 2", "Tanaka (1, 1) → Devil 2" on 7/4
    const marks = day(page, "7/4").getByRole("img");
    await expect(marks).toHaveCount(2);
    await expect(marks.nth(0)).toHaveAccessibleName("Priestess rank-up");
    await expect(marks.nth(1)).toHaveAccessibleName("Devil rank-up");
  });

  test("leaves a day with only rank 1 unmarked", async ({ page }) => {
    // "Join the track team → Chariot 1" and "Yuko event (1, 1)" on 4/23
    await expect(day(page, "4/23").getByRole("img")).toHaveCount(0);
  });

  test("colours a day's mark as its Arcana", async ({ page }) => {
    const colour = (text) => text.evaluate((e) => getComputedStyle(e).color);
    const mark = day(page, "4/24").getByRole("img", {
      name: "Chariot rank-up",
    });
    const tag = page
      .locator("label", { hasText: "Kazushi (2, Any, Any) → Chariot 2" })
      .getByText("Chariot", { exact: true });
    expect(await colour(mark)).toEqual(await colour(tag));
  });
});
