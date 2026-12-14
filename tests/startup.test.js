const path = require("node:path");
const assert = require("node:assert");
const { webkit } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const {
  describe,
  test,
  before,
  after,
  beforeEach,
  afterEach,
} = require("node:test");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

describe("a new game, opened in WebKit", () => {
  let browser, page, errors;

  before(async () => {
    browser = await webkit.launch();
  });
  after(() => browser.close());

  beforeEach(async () => {
    page = await browser.newPage();
    page.setDefaultTimeout(5000);
    errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(builtPage).href);
  });
  afterEach(() => page.close());

  test("starts without an error", () => {
    assert.deepEqual(errors, []);
  });

  test("shows the Tartarus tutorial in the bar", async () => {
    const bar = await page.locator("#where").innerText();
    assert.equal(bar.split(" · ")[0], "Now: 4/20 Dark Hour");
  });

  test("opens Settings", async () => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("dialog", { name: "Settings" }).waitFor();
  });

  test("folds a finished slot into its day", async () => {
    const april21 = page.locator("section.day", {
      has: page.getByRole("heading", { name: "4/21" }),
    });
    await page.getByLabel("Tartarus tutorial").check();
    await april21.getByLabel("Stay awake in class").check();
    await april21.getByText("Stay awake in class").waitFor({ state: "hidden" });
    await april21
      .getByRole("button", { name: "Show done: Afternoon" })
      .waitFor();
  });
});
