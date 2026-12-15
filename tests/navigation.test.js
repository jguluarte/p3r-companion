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
    ["Social", "Social Links"],
    ["Personas", "Personas"],
    ["Fuse", "Fuse"],
    ["Schedule", "Next Social Links"],
  ];
  for (const [tab, heading] of tabs)
    test(`shows the ${tab} tab and marks it current`, async ({ page }) => {
      const link = page.getByRole("link", { name: tab, exact: true });
      await link.click();
      await expect(
        page.getByRole("heading", { name: heading, exact: true, level: 2 }),
      ).toBeVisible();
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(
        page
          .getByRole("navigation", { name: "Sections" })
          .locator('[aria-current="page"]'),
      ).toHaveCount(1);
    });

  test("names the tab in the page's title", async ({ page }) => {
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await expect(page).toHaveTitle("Social · P3 Reload companion");
  });

  test("moves the focus to the tab's heading", async ({ page }) => {
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "Social Links",
        exact: true,
        level: 2,
      }),
    ).toBeFocused();
  });

  test("goes to the unlock dates from the Guide's requests", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page
      .getByRole("link", { name: "When the locked Personas open up" })
      .click();
    await expect(
      page.getByRole("heading", { name: "When the locked Personas open up" }),
    ).toBeInViewport();
  });

  test("goes to the Sources from the Guide's top", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page
      .getByRole("main")
      .getByRole("link", { name: "Sources", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Sources", exact: true }),
    ).toBeInViewport();
  });

  test("keeps Back in view at the unlock dates", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page
      .getByRole("link", { name: "When the locked Personas open up" })
      .click();
    await expect(
      page.getByRole("heading", { name: "When the locked Personas open up" }),
    ).toBeInViewport();
    await expect(page.getByRole("button", { name: "Back" })).toBeInViewport();
  });

  test("has no Guide tab", async ({ page }) => {
    await expect(
      page.getByRole("navigation", { name: "Sections" }).getByRole("link"),
    ).toHaveText(["Schedule", "Social", "Personas", "Fuse"]);
  });

  for (const tab of ["Schedule", "Social", "Personas", "Fuse"])
    test(`opens the Guide from Settings on the ${tab} tab`, async ({
      page,
    }) => {
      await page.getByRole("link", { name: tab, exact: true }).click();
      await page.getByRole("button", { name: "Settings" }).click();
      await page
        .getByRole("dialog", { name: "Settings" })
        .getByRole("link", { name: "Guide" })
        .click();
      await expect(
        page.getByRole("heading", { name: "Guide", level: 2 }),
      ).toBeVisible();
    });
});

test.describe("a new game, the header's Sources link", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Sources" })
      .click();
  });

  test("opens the Guide at its Sources", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Sources", exact: true }),
    ).toBeInViewport();
  });

  test("goes back to the Schedule", async ({ page }) => {
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("link", { name: "Schedule", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("a new game, the Guide opened from the Social tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.getByRole("link", { name: "Social", exact: true }).click();
  });

  test("goes back to the Social tab", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("link", { name: "Social", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("leaves the Guide out of the browser's back", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page.getByRole("button", { name: "Back" }).click();
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: "Guide", level: 2 }),
    ).toBeHidden();
  });

  test("goes back to the Social tab after a look at 11/13", async ({
    page,
  }) => {
    // Futsunushi opens with Magician rank 10, "Kenji → Magician 10" on 11/13
    // (src/schedule.txt)
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page
      .getByRole("row", { name: /Futsunushi/ })
      .getByRole("link", { name: "11/13" })
      .click();
    await page.goBack();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(
      page.getByRole("link", { name: "Social", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("a new game, the Guide opened from the Personas list", () => {
  test("goes back to the row he was looking at", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#personas");
    const uriel = page.getByRole("row", { name: /Uriel/ });
    await uriel.scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Settings" }).click();
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(uriel).toBeInViewport();
  });
});

test.describe("Jack Frost's page, opened from the Personas list", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#personas");
    await page.getByRole("link", { name: "Jack Frost", exact: true }).click();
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

  test("goes back to the Personas list", async ({ page }) => {
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: "Personas", exact: true, level: 2 }),
    ).toBeVisible();
  });

  test("goes to the Social Links from his Arcana before its rank 1", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Magician", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "Social Links",
        exact: true,
        level: 2,
      }),
    ).toBeVisible();
  });
});

test.describe("a new game, scrolled down the Personas list", () => {
  // back lands at the top of the tab: the page scrolls up on every tab change
  test.fixme("goes back to Uriel's row from Uriel's page", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#personas");
    const uriel = page.getByRole("row", { name: /Uriel/ });
    await uriel.scrollIntoViewIfNeeded();
    await uriel.getByRole("link", { name: "Uriel", exact: true }).click();
    await page.goBack();
    await expect(uriel).toBeInViewport();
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

  test("to the Social Links, for the Hermit before its rank 1", async ({
    page,
  }) => {
    await page.goto(pathToFileURL(builtPage).href + "#social/hermit");
    await expect(
      page.getByRole("heading", {
        name: "Social Links",
        exact: true,
        level: 2,
      }),
    ).toBeVisible();
  });
});
