const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");
const { socialLinks, rankLines } = require("./rank_lines");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T20:00:00") });
  await page.goto(pathToFileURL(builtPage).href);
  await page.clock.pauseAt(new Date("2026-12-14T20:00:10"));
});

test.describe("a new game, on the Social tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("lists none, and says how a Social Link shows up", async ({ page }) => {
    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(
      page.getByText(
        "A Social Link shows here once you check off its first rank on the " +
          "Schedule.",
      ),
    ).toBeVisible();
  });
});

test.describe("Magician rank 1 checked off on the Schedule", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Automatic event → Magician 1").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("lists the Magician with Kenji, rank 1 and its next rank-up", async ({
    page,
  }) => {
    // "Automatic event → Magician 1" on 4/22, then "Kenji (3, 1) → Magician
    // 2" on 5/26 (src/schedule.txt); Kenji in data/social_links.json
    await expect(page.getByRole("cell")).toHaveText([
      "Magician",
      "Kenji",
      "1/10",
      "5/26",
    ]);
  });

  test("leaves the Chariot off until its rank 1", async ({ page }) => {
    // "Join the track team → Chariot 1" on 4/23 (src/schedule.txt); Kazushi
    // in data/social_links.json
    const social = page.locator("#social");
    await expect(social).not.toContainText("Chariot");
    await expect(social).not.toContainText("Kazushi");
  });

  test("opens Kenji's page from his row", async ({ page }) => {
    await page.getByRole("link", { name: "Kenji" }).click();
    await expect(
      page.getByRole("heading", { name: "Kenji", level: 2 }),
    ).toBeVisible();
  });

  test("goes back to the list from Kenji's page", async ({ page }) => {
    await page.getByRole("link", { name: "Kenji" }).click();
    await page.goBack();
    await expect(
      page.getByRole("heading", {
        name: "Social Links",
        exact: true,
        level: 2,
      }),
    ).toBeVisible();
  });

  test("opens Kenji's page from Jack Frost's Arcana", async ({ page }) => {
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByRole("link", { name: "Jack Frost", exact: true }).click();
    await page.getByRole("link", { name: "Magician", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Kenji", level: 2 }),
    ).toBeVisible();
  });

  test("colours the Magician the same on every tab", async ({ page }) => {
    const colour = (text) => text.evaluate((e) => getComputedStyle(e).color);
    const onSocial = await colour(
      page
        .getByRole("row", { name: /Kenji/ })
        .getByText("Magician", { exact: true }),
    );
    await page.getByRole("link", { name: "Personas", exact: true }).click();
    await page.getByRole("link", { name: "Jack Frost", exact: true }).click();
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
      onSocial,
      onSocial,
      onSocial,
    ]);
  });
});

test.describe("Kenji's page, with the Magician at rank 1", () => {
  let futsunushi;

  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Automatic event → Magician 1").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await page.getByRole("link", { name: "Kenji" }).click();
    // the Magician's rank 10 Persona (data/social_links.json)
    futsunushi = page.getByRole("link", { name: "Futsunushi" });
  });

  test("hides the rank 10 reward", async () => {
    await expect(futsunushi).toBeHidden();
  });

  test("shows the rank 10 reward once he asks", async ({ page }) => {
    await page.getByText("A reward waits at rank 10").click();
    await expect(futsunushi).toBeVisible();
  });

  test("hides the reward again on his next visit", async ({ page }) => {
    await page.getByText("A reward waits at rank 10").click();
    await page.goBack();
    await page.getByRole("link", { name: "Kenji" }).click();
    await expect(futsunushi).toBeHidden();
  });
});

test.describe("Magician rank 10 checked off on the Schedule", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Kenji → Magician 10").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await page.getByRole("link", { name: "Kenji" }).click();
  });

  test("shows the rank 10 reward without asking", async ({ page }) => {
    // "Kenji → Magician 10" on 11/13 (src/schedule.txt); Futsunushi is the
    // Magician's rank 10 Persona (data/social_links.json)
    await expect(page.getByRole("link", { name: "Futsunushi" })).toBeVisible();
  });
});

test.describe("Magician rank 2 checked off on the Schedule", () => {
  let kenji;

  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Automatic event → Magician 1").check();
    await page.getByLabel("Kenji (3, 1) → Magician 2").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
    kenji = page.getByRole("row", { name: /Kenji/ });
  });

  test("shows the Magician at rank 2", async () => {
    await expect(kenji.getByRole("cell", { name: "2/10" })).toBeVisible();
  });

  test("moves the Magician's next rank-up on to 5/28", async () => {
    // "Kenji (3, 2) → Magician 3" on 5/28 (src/schedule.txt)
    await expect(kenji.getByRole("cell", { name: "5/28" })).toBeVisible();
  });
});

test.describe("Magician rank 2 checked off, then unchecked", () => {
  test.beforeEach(async ({ page }) => {
    const rank2 = page.getByLabel("Kenji (3, 1) → Magician 2");
    await page.getByLabel("Automatic event → Magician 1").check();
    await rank2.check();
    await page.clock.runFor(2500);
    await rank2.uncheck();
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("drops the Magician back to rank 1", async ({ page }) => {
    const kenji = page.getByRole("row", { name: /Kenji/ });
    await expect(kenji.getByRole("cell", { name: "1/10" })).toBeVisible();
  });
});

test.describe("Magician rank 1 checked off, then unchecked", () => {
  test.beforeEach(async ({ page }) => {
    const rank1 = page.getByLabel("Automatic event → Magician 1");
    await rank1.check();
    await page.clock.runFor(2500);
    await rank1.uncheck();
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("takes the Magician off the Social tab", async ({ page }) => {
    await expect(page.getByRole("row", { name: /Kenji/ })).toHaveCount(0);
  });
});

test.describe("the Fool's ranks 1 and 2 checked off on the Schedule", () => {
  test.beforeEach(async ({ page }) => {
    const day = (date) =>
      page.locator("section.day", {
        has: page.getByRole("heading", { name: date }),
      });
    await day("4/18").getByLabel("Story event → Fool 1").check();
    await day("4/20").getByLabel("Story event → Fool 2").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("lists the Fool with S.E.E.S. at rank 2", async ({ page }) => {
    // "Story event → Fool 2" on 4/20, then "Story battle → Fool 3" on 5/9
    // (src/schedule.txt); S.E.E.S. in data/social_links.json
    await expect(page.getByRole("cell")).toHaveText([
      "Fool",
      "S.E.E.S.",
      "2/10",
      "5/9",
    ]);
  });
});

test.describe("the Fool's ranks 1 to 3 checked off on the Schedule", () => {
  test.beforeEach(async ({ page }) => {
    const day = (date) =>
      page.locator("section.day", {
        has: page.getByRole("heading", { name: date }),
      });
    await day("4/18").getByLabel("Story event → Fool 1").check();
    await day("4/20").getByLabel("Story event → Fool 2").check();
    await day("5/9").getByLabel("Story battle → Fool 3").check();
    await page.clock.runFor(2500);
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("lists the Fool with S.E.E.S. at rank 3", async ({ page }) => {
    // "Story battle → Fool 3" on 5/9, then "Story battle → Fool 4" on 7/7
    // (src/schedule.txt); S.E.E.S. in data/social_links.json
    await expect(page.getByRole("cell")).toHaveText([
      "Fool",
      "S.E.E.S.",
      "3/10",
      "7/7",
    ]);
  });
});

test.describe("a story link's rank lines checked off in order", () => {
  const day = (page, date) =>
    page.locator("section.day", {
      has: page.getByRole("heading", { name: date }),
    });

  test("reads each Fool rank on the Social tab", async ({ page }) => {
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
      await page.getByRole("link", { name: "Social", exact: true }).click();
      await expect(
        page
          .getByRole("row", { name: /Fool/ })
          .getByRole("cell", { name: `${rank}/10`, exact: true }),
      ).toBeVisible();
    }
  });

  test("reads each Death rank on the Social tab", async ({ page }) => {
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
      await page.getByRole("link", { name: "Social", exact: true }).click();
      await expect(
        page
          .getByRole("row", { name: /Death/ })
          .getByRole("cell", { name: `${rank}/10`, exact: true }),
      ).toBeVisible();
    }
  });

  test("reads each Judgement rank on the Social tab", async ({ page }) => {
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
      await page.getByRole("link", { name: "Social", exact: true }).click();
      await expect(
        page
          .getByRole("row", { name: /Judgement/ })
          .getByRole("cell", { name: `${rank}/10`, exact: true }),
      ).toBeVisible();
    }
  });
});

test.describe("every Social Link's rank lines checked off in order", () => {
  const day = (page, date) =>
    page.locator("section.day", {
      has: page.getByRole("heading", { name: new RegExp(`^${date} `) }),
    });
  const rankLinesOf = (arcana) =>
    rankLines
      .filter((line) => line.arcana === arcana)
      .sort((a, b) => a.rank - b.rank);
  const byLink = Object.keys(socialLinks).map(rankLinesOf);

  // a link's row once its first n rank lines are checked off
  const rowAfter = (lines, n) => {
    const reached = lines.slice(0, n).at(-1);
    const next = lines[n];
    return [
      reached.arcana,
      socialLinks[reached.arcana].person,
      `${reached.rank}/10`,
      next ? next.date : "",
    ];
  };

  test("lists each link at each rank, then shows its rank 10 reward", async ({
    page,
  }) => {
    const longest = Math.max(...byLink.map((lines) => lines.length));
    for (let n = 1; n <= longest; n++) {
      await page.getByRole("link", { name: "Schedule", exact: true }).click();
      for (const line of byLink.flatMap((lines) => lines.slice(n - 1, n)))
        await day(page, line.date).getByLabel(line.text).check();
      await page.clock.runFor(2500);
      await page.getByRole("link", { name: "Social", exact: true }).click();
      await expect(page.getByRole("cell")).toHaveText(
        byLink.flatMap((lines) => rowAfter(lines, n)),
      );
    }
    for (const [arcana, link] of Object.entries(socialLinks)) {
      await page
        .getByRole("row", { name: new RegExp(`^${arcana} `) })
        .getByRole("link")
        .click();
      await expect(
        page.getByRole("link", { name: link.rank_10_persona }),
      ).toBeVisible();
      await page.goBack();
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
