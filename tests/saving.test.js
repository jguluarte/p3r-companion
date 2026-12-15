const path = require("node:path");
const { test: base, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

const builtPage = path.resolve(__dirname, "..", "dist", "index.html");

/* his account as the artifact runtime holds it: one document per path, read
   and written whole, shared by every device he signs in on */
class Account {
  docs = new Map();
  #devices = [];

  constructor(browser) {
    this.browser = browser;
  }

  /* a new device signed in to this account, with the page open on it */
  async openPage() {
    const device = await this.browser.newContext();
    this.#devices.push(device);
    await device.exposeBinding(
      "readDoc",
      (_, docPath) => this.docs.get(docPath) ?? null,
    );
    await device.exposeBinding("writeDoc", (_, docPath, data) =>
      this.docs.set(docPath, data),
    );
    await device.addInitScript(() => {
      const doc = (docPath) => ({
        get: async () => {
          const data = await window.readDoc(docPath);
          return { exists: data !== null, data: () => data, metadata: {} };
        },
        set: (data) => window.writeDoc(docPath, data),
      });
      const capabilities = { db: { doc }, user: { id: async () => "player" } };
      window.claude = { use: async (name) => capabilities[name] };
    });
    const page = await device.newPage();
    await page.goto(pathToFileURL(builtPage).href);
    return page;
  }

  async signOut() {
    for (const device of this.#devices) await device.close();
  }
}

const test = base.extend({
  account: async ({ browser }, use) => {
    const account = new Account(browser);
    await use(account);
    await account.signOut();
  },
});

test.use({ browserName: "webkit", actionTimeout: 5000 });

const day = (page, date) =>
  page.locator("section.day", {
    has: page.getByRole("heading", { name: date }),
  });

const matchesAccount = (page) =>
  expect(
    page.getByText("Saved on this device and to your account."),
  ).toBeVisible();

/* the page sends a change to his account a moment after he makes it */
async function sentToAccount(page) {
  await expect(
    page.getByText("Saved on this device. Not sent to your account yet."),
  ).toBeVisible();
  await matchesAccount(page);
}

/* what the browser tells the page when he switches back to it from the game */
const comeBackTo = (page) =>
  page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

test.describe("a page with no account to save to", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(pathToFileURL(builtPage).href);
  });

  test("keeps what he checked off over a reload", async ({ page }) => {
    await day(page, "4/18").getByLabel("Story event → Fool 1").check();
    await page.reload();
    await expect(page.locator("#where")).toHaveText("4/20 ~ Evening");
  });

  test("keeps what he unchecked again over a reload", async ({ page }) => {
    const line = page.getByLabel("Tartarus tutorial");
    await line.check();
    await line.uncheck();
    await page.reload();
    await expect(line).not.toBeChecked();
  });

  test("keeps Have these 7 Personas checked off by its Personas", async ({
    page,
  }) => {
    await page.getByRole("checkbox", { name: "Ara Mitama Lv 6" }).check();
    await page.getByRole("checkbox", { name: "Pixie Lv 2" }).check();
    await page.getByRole("checkbox", { name: "Forneus Lv 7" }).check();
    await page.getByRole("checkbox", { name: "Silky Lv 5" }).check();
    await page.getByRole("checkbox", { name: "Apsaras Lv 2" }).check();
    await page.getByRole("checkbox", { name: "Angel Lv 4" }).check();
    await page
      .getByRole("group", { name: "Have these 7 Personas" })
      .getByRole("checkbox", { name: "Omoikane Lv 7" })
      .check();
    await page.reload();
    await expect(
      page.getByRole("checkbox", { name: "Have these 7 Personas" }),
    ).toBeChecked();
  });

  test("keeps Personas above his level shown over a reload", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByLabel("Your level").fill("12");
    await page.getByLabel("Your level").press("Enter");
    await page.getByLabel("Show Personas above my level").check();
    await page.reload();
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByLabel("Show Personas above my level")).toBeChecked();
  });

  test("hides above his level in a save from before the switch", async ({
    page,
  }) => {
    const olderPlaythrough = {
      v: 1,
      t: 1,
      opts: { locked: false, ignore: false },
    };
    await page.evaluate(
      (save) => localStorage.setItem("p3r-pt-v1", JSON.stringify(save)),
      olderPlaythrough,
    );
    await page.reload();
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(
      page.getByLabel("Show Personas above my level"),
    ).not.toBeChecked();
  });
});

test.describe("his progress saved from his iPad", () => {
  let ipad;

  test.beforeEach(async ({ account }) => {
    ipad = await account.openPage();
    await day(ipad, "4/18").getByLabel("Story event → Fool 1").check();
    await sentToAccount(ipad);
  });

  test("his iPhone opens where the iPad got to", async ({ account }) => {
    const iphone = await account.openPage();
    await expect(iphone.locator("#where")).toHaveText("4/20 ~ Evening");
  });

  test("comes back after the browser forgot the page", async () => {
    await ipad.evaluate(() => localStorage.clear());
    await ipad.reload();
    await expect(ipad.locator("#where")).toHaveText("4/20 ~ Evening");
  });

  test("comes back when the browser's copy isn't a save", async () => {
    await ipad.evaluate(() => {
      for (const key of Object.keys(localStorage)) localStorage[key] = "{";
    });
    await ipad.reload();
    await expect(ipad.locator("#where")).toHaveText("4/20 ~ Evening");
  });

  test("stays when his account holds empty documents", async ({ account }) => {
    for (const docPath of account.docs.keys()) account.docs.set(docPath, {});
    await ipad.reload();
    await matchesAccount(ipad);
    await expect(ipad.locator("#where")).toHaveText("4/20 ~ Evening");
  });
});

test.describe("his iPad left open while he plays on his iPhone", () => {
  let ipad;

  test.beforeEach(async ({ account }) => {
    ipad = await account.openPage();
    const iphone = await account.openPage();
    await day(iphone, "4/18").getByLabel("Story event → Fool 1").check();
    await sentToAccount(iphone);
  });

  test("offers the iPhone's save when he comes back", async () => {
    await comeBackTo(ipad);
    await expect(ipad.getByRole("status")).toContainText(
      "Another device saved your progress.",
    );
    await expect(ipad.locator("#where")).toHaveText("4/18 ~ Evening");
  });

  test("loads the iPhone's save when he taps Refresh", async () => {
    await comeBackTo(ipad);
    await ipad.getByRole("button", { name: "Refresh" }).click();
    await expect(ipad.getByRole("status")).toBeHidden();
    await expect(ipad.locator("#where")).toHaveText("4/20 ~ Evening");
  });

  test("never sends the iPad's older progress", async ({ account }) => {
    await day(ipad, "4/21").getByLabel("Stay awake in class").check();
    await expect(ipad.getByRole("status")).toContainText(
      "Another device saved your progress.",
    );
    const mac = await account.openPage();
    await expect(mac.locator("#where")).toHaveText("4/20 ~ Evening");
  });
});

test.describe("his iPad, last opened when saves kept a base copy", () => {
  let ipad;

  test.beforeEach(async ({ account }) => {
    ipad = await account.openPage();
    await ipad.getByLabel("Tartarus tutorial").check();
    await sentToAccount(ipad);
    await ipad.evaluate(() => {
      localStorage.setItem("p3r-100-base", localStorage.getItem("p3r-100-v1"));
      localStorage.setItem("p3r-pt-base", localStorage.getItem("p3r-pt-v1"));
      localStorage.removeItem("p3r-seen");
    });
    await ipad.reload();
  });

  test("opens on his account without offering another save", async () => {
    await matchesAccount(ipad);
    await expect(ipad.getByRole("status")).toBeHidden();
  });
});

test.describe("Personas and settings saved from his iPad", () => {
  let ipad;

  test.beforeEach(async ({ account }) => {
    ipad = await account.openPage();
    await ipad.getByRole("link", { name: "Personas" }).click();
  });

  test("his iPhone shows Pixie registered", async ({ account }) => {
    await ipad.getByLabel("Pixie registered", { exact: true }).check();
    await sentToAccount(ipad);
    const iphone = await account.openPage();
    await matchesAccount(iphone);
    await iphone.getByRole("link", { name: "Personas" }).click();
    await expect(
      iphone.getByLabel("Pixie registered", { exact: true }),
    ).toBeChecked();
  });

  test("his iPhone shows Pixie carrying", async ({ account }) => {
    await ipad.getByLabel("Pixie carrying", { exact: true }).check();
    await sentToAccount(ipad);
    const iphone = await account.openPage();
    await matchesAccount(iphone);
    await iphone.getByRole("link", { name: "Personas" }).click();
    await expect(
      iphone.getByLabel("Pixie carrying", { exact: true }),
    ).toBeChecked();
  });

  test("his iPhone shows what he can't get yet", async ({ account }) => {
    await ipad.getByRole("button", { name: "Settings" }).click();
    await ipad.getByLabel("Show what I can't get yet").check();
    await sentToAccount(ipad);
    const iphone = await account.openPage();
    await matchesAccount(iphone);
    await iphone.getByRole("link", { name: "Personas" }).click();
    await iphone.getByRole("button", { name: "Settings" }).click();
    await expect(iphone.getByLabel("Show what I can't get yet")).toBeChecked();
  });

  test("his iPhone shows his level", async ({ account }) => {
    await ipad.getByRole("button", { name: "Settings" }).click();
    await ipad.getByLabel("Your level").fill("12");
    await ipad.getByLabel("Your level").press("Enter");
    await sentToAccount(ipad);
    const iphone = await account.openPage();
    await matchesAccount(iphone);
    await iphone.getByRole("link", { name: "Personas" }).click();
    await iphone.getByRole("button", { name: "Settings" }).click();
    await expect(iphone.getByLabel("Your level")).toHaveValue("12");
  });
});
