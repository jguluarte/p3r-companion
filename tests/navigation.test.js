const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.describe("a new game, going from tab to tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
  });

  const tabs = [
    ["Arcana", "Arcana"],
    ["Personas", "Personas"],
    ["Fuse", "Fuse"],
    ["Schedule", "Next Social Links"],
  ];
  for (const [tab, heading] of tabs)
    test(`shows the ${tab} tab and marks it current`, async ({ page }) => {
      const link = page.getByRole("link", { name: tab, exact: true });
      await link.click();
      await expect(
        page.getByRole("heading", { name: heading, level: 2 }),
      ).toBeVisible();
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(
        page
          .getByRole("navigation", { name: "Sections" })
          .locator('[aria-current="page"]'),
      ).toHaveCount(1);
    });

  test("names the tab in the page's title", async ({ page }) => {
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    await expect(page).toHaveTitle("Arcana · P3 Reload companion");
  });

  test("moves the focus to the tab's heading", async ({ page }) => {
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Arcana", level: 2 }),
    ).toBeFocused();
  });

  test("goes to the unlock dates from the Arcana tab's note", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    await page.getByText("How to read this").filter({ visible: true }).click();
    await page.getByRole("link", { name: "Guide", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "When the locked Personas open up" }),
    ).toBeInViewport();
  });

  test("keeps Back in view above the unlock dates", async ({ page }) => {
    // the page scrolls smoothly unless reduced motion is on, and the boxes
    // are compared where the scroll lands
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
    await page.getByText("How to read this").filter({ visible: true }).click();
    await page.getByRole("link", { name: "Guide", exact: true }).click();
    const unlockDates = page.getByRole("heading", {
      name: "When the locked Personas open up",
    });
    await expect(unlockDates).toBeInViewport();
    const back = page.getByRole("button", { name: "Back" });
    await expect(back).toBeInViewport();
    const backBox = await back.boundingBox();
    const headingBox = await unlockDates.boundingBox();
    expect(headingBox.y).toBeGreaterThanOrEqual(backBox.y + backBox.height);
  });

  test("has no Guide tab", async ({ page }) => {
    await expect(
      page.getByRole("navigation", { name: "Sections" }).getByRole("link"),
    ).toHaveText(["Schedule", "Arcana", "Personas", "Fuse"]);
  });

  for (const tab of ["Schedule", "Arcana", "Personas", "Fuse"])
    test(`opens the Guide from Settings on the ${tab} tab`, async ({
      page,
    }) => {
      await page.getByRole("link", { name: tab, exact: true }).click();
      await page.getByRole("button", { name: "Settings" }).click();
      await page.getByRole("link", { name: "Open the Guide" }).click();
      await expect(
        page.getByRole("heading", { name: "Guide", level: 2 }),
      ).toBeVisible();
    });
});

test.describe("a new game, the Guide opened from the Arcana tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.getByRole("link", { name: "Arcana", exact: true }).click();
  });

  test("goes back to the Arcana tab", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("link", { name: "Open the Guide" }).click();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("link", { name: "Arcana", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("goes back to the Hermit card he was looking at", async ({ page }) => {
    const hermit = page.getByRole("region", { name: "Hermit" });
    await hermit.getByRole("heading").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("link", { name: "Open the Guide" }).click();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(hermit.getByRole("heading")).toBeInViewport();
  });

  test("leaves the Guide out of the browser's back", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("link", { name: "Open the Guide" }).click();
    await page.getByRole("button", { name: "Back" }).click();
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: "Guide", level: 2 }),
    ).toBeHidden();
  });

  test("goes back to the Arcana tab after a look at 11/13", async ({
    page,
  }) => {
    // Futsunushi opens with Magician rank 10, "Kenji → Magician 10" on 11/13
    // (src/schedule.txt)
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("link", { name: "Open the Guide" }).click();
    await page
      .getByRole("row", { name: /Futsunushi/ })
      .getByRole("link", { name: "11/13" })
      .click();
    await page.goBack();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("link", { name: "Arcana", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("Jack Frost's page, opened from the Magician card", () => {
  let magician;

  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#arcana");
    await page.getByRole("link", { name: "Magician 0/10" }).click();
    magician = page.getByRole("region", { name: "Magician" });
    await magician
      .getByRole("link", { name: "Jack Frost", exact: true })
      .click();
  });

  test("shows Jack Frost under the Personas tab", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Jack Frost", level: 2 }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Personas", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("names Jack Frost in the page's title", async ({ page }) => {
    await expect(page).toHaveTitle("Jack Frost · P3 Reload companion");
  });

  test("goes back to the Magician card", async ({ page }) => {
    await page.goBack();
    await expect(magician.getByRole("heading")).toBeInViewport();
  });

  test("goes to the Magician card from his Arcana", async ({ page }) => {
    await page.getByRole("link", { name: "Magician", exact: true }).click();
    await expect(magician.getByRole("heading")).toBeInViewport();
  });
});

test.describe("a new game, scrolled down the Arcana tab", () => {
  // back lands at the top of the tab: the page scrolls up on every tab change
  test.fixme("goes back to the Hermit card from Mothman's page", async ({
    page,
  }) => {
    await page.goto(pathToFileURL(builtPage).href + "#arcana");
    const hermit = page.getByRole("region", { name: "Hermit" });
    await hermit.getByRole("heading").scrollIntoViewIfNeeded();
    await hermit.getByRole("link", { name: "Mothman", exact: true }).click();
    await page.goBack();
    await expect(hermit.getByRole("heading")).toBeInViewport();
  });
});

test.describe("a new game, opened from a link", () => {
  test("to the Personas list", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#personas");
    await expect(
      page.getByRole("heading", { name: "Personas", level: 2 }),
    ).toBeVisible();
  });

  test("to Jack Frost's page", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#p/jack-frost");
    await expect(
      page.getByRole("heading", { name: "Jack Frost", level: 2 }),
    ).toBeVisible();
  });

  test("to the Hermit card", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#arc-hermit");
    await expect(
      page.getByRole("heading", { name: "Hermit", level: 3 }),
    ).toBeInViewport();
  });
});
