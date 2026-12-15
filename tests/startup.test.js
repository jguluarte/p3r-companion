const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

test.use({ browserName: "webkit", actionTimeout: 5000 });

test.describe("a new game, opened in WebKit", () => {
  let errors;

  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(builtPage).href);
  });

  test("starts without an error", () => {
    expect(errors).toEqual([]);
  });

  test("starts the bar at 4/18's evening", async ({ page }) => {
    await expect(page.locator("#where")).toHaveText("4/18 ~ Evening");
  });

  test("shows Dark Hour in the bar as 4/20's card labels it", async ({
    page,
  }) => {
    const look = (e) => {
      const { color, fontSize, textTransform } = getComputedStyle(e);
      return { color, fontSize, textTransform };
    };
    const april18 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/18" }),
    });
    const april20 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/20" }),
    });
    await april18.getByLabel("Story event → Fool 1").check();
    await april20.getByLabel("Story event → Fool 2").check();
    const inBar = page.locator("#where").getByText("Dark Hour");
    const onCard = april20.getByText("Dark Hour", { exact: true });
    expect(await inBar.evaluate(look)).toEqual(await onCard.evaluate(look));
  });

  test("opens Settings", async ({ page }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("dialog", { name: "Settings" }).waitFor();
  });

  test("folds a finished slot into its day", async ({ page }) => {
    const april18 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/18" }),
    });
    const april20 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/20" }),
    });
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await april18.getByLabel("Story event → Fool 1").check();
    await april20.getByLabel("Story event → Fool 2").check();
    await page.getByLabel("Tartarus tutorial").check();
    await april21.getByLabel("Stay awake in class").check();
    await april21.getByText("Stay awake in class").waitFor({ state: "hidden" });
    await april21
      .getByRole("button", { name: "Show done: Afternoon" })
      .waitFor();
  });
});
