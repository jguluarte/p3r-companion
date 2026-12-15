const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");
const { rankLines } = require("./rank_lines");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

// where a thing sits in the window once the page's smooth scroll has stopped
async function restingTopOf(thing) {
  await thing.page().waitForFunction(
    () =>
      new Promise((stopped) => {
        const y = scrollY;
        setTimeout(() => stopped(scrollY === y), 200);
      }),
  );
  return Math.round((await thing.boundingBox()).y);
}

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
  let sources, top;

  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    sources = page.getByRole("banner").getByRole("link", { name: "Sources" });
    await sources.scrollIntoViewIfNeeded();
    top = await restingTopOf(sources);
    await sources.click();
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

  test("goes back to the Schedule's top, where he tapped it", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Back" }).click();
    expect(await restingTopOf(sources)).toBe(top);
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
    const top = await restingTopOf(uriel);
    await page
      .getByRole("dialog", { name: "Settings" })
      .getByRole("link", { name: "Guide" })
      .click();
    await page.getByRole("button", { name: "Back" }).click();
    expect(await restingTopOf(uriel)).toBe(top);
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
  let uriel, top;

  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#personas");
    uriel = page.getByRole("row", { name: /Uriel/ });
    await uriel.scrollIntoViewIfNeeded();
    top = await restingTopOf(uriel);
    await uriel.getByRole("link", { name: "Uriel", exact: true }).click();
  });

  test("goes back to Uriel's row from Uriel's page", async ({ page }) => {
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(uriel)).toBe(top);
  });

  test("goes back to Uriel's row by the browser's back", async ({ page }) => {
    await page.goBack();
    expect(await restingTopOf(uriel)).toBe(top);
  });

  test("goes back to Uriel's row after a reload of Uriel's page", async ({
    page,
  }) => {
    await page.reload();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(uriel)).toBe(top);
  });
});

test.describe("a new game, opened on Jack Frost's page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#p/jack-frost");
  });

  test("goes to the Personas list from All Personas", async ({ page }) => {
    await page.getByRole("link", { name: "All Personas" }).click();
    await expect(
      page.getByRole("heading", { name: "Personas", exact: true, level: 2 }),
    ).toBeVisible();
  });

  test("still has All Personas after a reload", async ({ page }) => {
    await page.reload();
    await expect(
      page.getByRole("link", { name: "All Personas" }),
    ).toBeVisible();
  });
});

test.describe("a new game, scrolled past Now on the Schedule", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    await page.mouse.wheel(0, 300);
  });

  test("goes back to 4/21's Have card from Pixie's page", async ({ page }) => {
    // Have Ara Mitama, Omoikane, Pixie and Forneus on 4/21 (src/schedule.txt)
    const pixie = page
      .getByRole("group", { name: "Have these 7 Personas" })
      .getByRole("link", { name: "Pixie", exact: true });
    await pixie.scrollIntoViewIfNeeded();
    const top = await restingTopOf(pixie);
    await pixie.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(pixie)).toBe(top);
  });

  test("goes back to 4/21's Fuse card from Jack Frost's page", async ({
    page,
  }) => {
    // Fuse Jack Frost from Silky + Apsaras on 4/21 (src/schedule.txt)
    const jackFrost = page
      .getByRole("group", { name: "Fuse 2 Personas" })
      .getByRole("link", { name: "Jack Frost", exact: true });
    await jackFrost.scrollIntoViewIfNeeded();
    const top = await restingTopOf(jackFrost);
    await jackFrost.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(jackFrost)).toBe(top);
  });

  test("goes back to 4/24's Bring chip from Ara Mitama's page", async ({
    page,
  }) => {
    // Kazushi (2, Any, Any) → Chariot 2 on 4/24 (src/schedule.txt) brings
    // Ara Mitama, a Chariot Persona the 4/21 Have card gets
    const bring = page
      .locator("section.day", {
        has: page.getByRole("heading", { name: "4/24" }),
      })
      .getByRole("link", { name: /^Bring Ara Mitama/ });
    await bring.scrollIntoViewIfNeeded();
    const top = await restingTopOf(bring);
    await bring.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(bring)).toBe(top);
  });
});

test.describe("every rank 1 checked off, scrolled down the Social tab", () => {
  const day = (page, date) =>
    page.locator("section.day", {
      has: page.getByRole("heading", { name: new RegExp(`^${date} `) }),
    });

  test("goes back to Aigis's row from her page", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
    for (const line of rankLines.filter((line) => line.rank === 1))
      await day(page, line.date).getByLabel(line.text).check();
    await page.getByRole("link", { name: "Social", exact: true }).click();
    // Aigis is the Aeon, the last Social Link (data/social_links.json)
    const aigis = page.getByRole("link", { name: "Aigis", exact: true });
    await aigis.scrollIntoViewIfNeeded();
    const top = await restingTopOf(aigis);
    await aigis.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(aigis)).toBe(top);
  });
});

test.describe("Magician rank 10 checked off, on Kenji's page", () => {
  test("goes back to Futsunushi's line from Futsunushi's page", async ({
    page,
  }) => {
    await page.goto(pathToFileURL(builtPage).href);
    // "Kenji → Magician 10" on 11/13 (src/schedule.txt); Futsunushi is the
    // Magician's rank 10 Persona (data/social_links.json)
    await page.getByLabel("Kenji → Magician 10").check();
    await page.getByRole("link", { name: "Social", exact: true }).click();
    await page.getByRole("link", { name: "Kenji" }).click();
    const futsunushi = page.getByRole("link", { name: "Futsunushi" });
    const top = await restingTopOf(futsunushi);
    await futsunushi.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(futsunushi)).toBe(top);
  });
});

test.describe("a new game, scrolled down the Fuse tab's Builder", () => {
  test("goes back to its plan from Chimera's page", async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href + "#fuse");
    const builder = page.getByRole("region", { name: "Builder" });
    await builder.getByLabel("Target").fill("Jack Frost");
    await builder.getByLabel("Target").press("Tab");
    // Chimera + Angel makes Jack Frost (data/), the Builder's sixth plan
    const chimera = builder
      .getByText("Fuse Chimera + Angel into Jack Frost.")
      .getByRole("link", { name: "Chimera", exact: true });
    await chimera.scrollIntoViewIfNeeded();
    const top = await restingTopOf(chimera);
    await chimera.click();
    await page.getByRole("link", { name: "Back", exact: true }).click();
    expect(await restingTopOf(chimera)).toBe(top);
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
