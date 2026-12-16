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

test.describe("a new game, on the Guide", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
  });

  test("opens Futsunushi on the day of Magician rank 10", async ({ page }) => {
    // "Kenji → Magician 10" on 11/13 (src/schedule.txt); the lock in
    // data/comp/magician.json
    const futsunushi = page.getByRole("row", { name: /Futsunushi/ });
    await expect(futsunushi).toContainText("11/13");
    await expect(futsunushi).toContainText(
      "Magician rank 10 (Handmade Choker)",
    );
  });

  test("opens Mothman at the first floor past its guardian", async ({
    page,
  }) => {
    // Vibrant Feather on 82F (data/rules.md, tools/build_compendium.py), and
    // "Reach floor 92" on 8/3 is the first floor line past it
    // (src/schedule.txt)
    const mothman = page.getByRole("row", { name: /^8\/3 .*Mothman/ });
    await expect(mothman).toContainText("Vibrant Feather, Tartarus 82F");
  });

  test("opens King Frost with Elizabeth's request #24", async ({ page }) => {
    // King Frost (#24) in data/rules.md
    await expect(
      page.getByRole("row", { name: /^Request .*King Frost/ }),
    ).toContainText("Elizabeth's request #24");
  });

  test("gives Hell Biker the date it picks where sources differ", async ({
    page,
  }) => {
    const sourcesDiffer = page
      .getByRole("listitem")
      .filter({ hasText: "Hell Biker: the schedule" });
    await expect(sourcesDiffer).toContainText("unlocks Hell Biker on 10/28");
    await expect(page.getByRole("row", { name: /Hell Biker/ })).toContainText(
      "10/28",
    );
  });

  test("says Game8 puts Seiten Taisei under Tower", async ({ page }) => {
    // "arcana conflict: Game8 lists Tower, aqiu384 data lists Chariot"
    // (data/dlc.json)
    await expect(
      page.getByRole("listitem").filter({ hasText: "Seiten Taisei (DLC)" }),
    ).toContainText("Game8 says Tower");
  });

  test("names the reward of each request that opens a Persona", async ({
    page,
  }) => {
    // the rewards in tools/build_compendium.py, and King Frost (#24) and
    // Nebiros (#49) in data/rules.md
    await expect(page.getByRole("row", { name: /^24 / })).toContainText(
      "Sugar Key, opens King Frost",
    );
    await expect(page.getByRole("row", { name: /^49 / })).toContainText(
      "Marionette, opens Nebiros",
    );
  });

  test("links the sources data/rules.md cites", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "PowerPyx: compendium" }),
    ).toHaveAttribute(
      "href",
      "https://www.powerpyx.com/persona-3-reload-full-persona-compendium/",
    );
    await expect(
      page.getByRole("link", { name: "Steam: fusion guide" }),
    ).toHaveAttribute(
      "href",
      "https://steamcommunity.com/sharedfiles/filedetails/?id=3210082034",
    );
  });

  test("links the walkthrough the schedule follows", async ({ page }) => {
    // README.md: the schedule follows PowerPyx's 100% walkthrough
    await expect(
      page.getByRole("link", { name: "PowerPyx 100% walkthrough" }),
    ).toHaveAttribute(
      "href",
      "https://www.powerpyx.com/persona-3-reload-100-walkthrough/",
    );
  });

  test("opens every source in a new tab", async ({ page }) => {
    const sameTab = await page
      .locator('a[href^="http"]')
      .evaluateAll((links) =>
        links.filter((a) => a.target !== "_blank").map((a) => a.href),
      );
    expect(sameTab).toEqual([]);
  });
});

test.describe("a new game, opened on the unlock dates", () => {
  test("opens Futsunushi on the day of Magician rank 10", async ({
    context,
  }) => {
    const guide = await context.newPage();
    await guide.goto(`${pathToFileURL(builtPage).href}#unlock-dates`);
    // "Kenji → Magician 10" on 11/13 (src/schedule.txt)
    await expect(guide.getByRole("row", { name: /Futsunushi/ })).toContainText(
      "11/13",
    );
  });
});

test.describe("Reach floor 92 checked off", () => {
  let unlockDates;

  test.beforeEach(async ({ page }) => {
    await page.getByLabel("Reach floor 92").check();
    await page.clock.runFor(2500);
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    unlockDates = page.getByRole("table").filter({
      has: page.getByRole("columnheader", { name: "Unlocked by" }),
    });
  });

  test("takes Mothman off the unlock dates", async () => {
    await expect(unlockDates).not.toContainText("Mothman");
  });

  test("shows Mothman again with the ones already open", async ({ page }) => {
    await page.getByRole("button", { name: "Show 1 already open" }).click();
    await expect(unlockDates).toContainText("Mothman");
  });
});
