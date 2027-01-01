const { test, expect } = require("@playwright/test");

class Device {
    #page;

    constructor(page) {
        this.#page = page;
    }

    async store(save) {
        await this.#page.addInitScript((stored) => {
            localStorage.setItem("p3r-companion", stored);
        }, JSON.stringify(save));
    }

    async read() {
        const stored = await this.#page.evaluate(() => {
            return localStorage.getItem("p3r-companion");
        });

        return JSON.parse(stored);
    }
}

class Account {
    #save;

    constructor(save) {
        this.#save = save;
    }

    async signIn(page) {
        await page.exposeFunction("readAccount", () => this.read());
        await page.exposeFunction("writeAccount", (save) => {
            this.#save = save;
        });

        await page.addInitScript(() => {
            const metadata = { fromCache: false };

            const get = async () => {
                const save = await window.readAccount();

                return { exists: true, data: () => save, metadata };
            };
            const set = (save) => window.writeAccount(save);

            const db = { doc: () => ({ get, set }) };
            const user = { id: async () => "player-1" };

            window.claude = { use: async (name) => ({ db, user })[name] };
        });
    }

    read() {
        return this.#save;
    }
}

test.describe("picking the cloud save over an older local one", () => {
    const deviceSave = {
        persona: ["Orpheus"],
        log: [],
        player_level: 5,
        last_modified: "2026-12-22T10:00:00.000Z",
    };
    const accountSave = {
        persona: ["Orpheus", "Apsaras", "Jack Frost"],
        log: ["4-21_level-12"],
        player_level: 12,
        last_modified: "2026-12-22T15:00:00.000Z",
    };

    let device, account;

    test.beforeEach(async ({ page }) => {
        device = new Device(page);
        account = new Account(accountSave);

        await device.store(deviceSave);
        await account.signIn(page);
    });

    test("shows its Persona as registered", async ({ page }) => {
        const cloudSave = page.getByRole("button", { name: "Cloud save" });
        const registered = page.getByRole("img", {
            name: "Registered",
            exact: true,
        });

        await page.goto("index.html#/personas/Jack Frost");
        await cloudSave.click();

        await expect(registered).toBeVisible();
    });

    test("registers another Persona in it", async ({ page }) => {
        const cloudSave = page.getByRole("button", { name: "Cloud save" });
        const card = page.getByRole("button", { name: "Pixie" });
        const popup = page.getByRole("dialog");
        const registered = page.getByRole("img", {
            name: "Registered",
            exact: true,
        });

        await page.goto("index.html#/personas/Pixie");
        await cloudSave.click();
        await card.click();
        await popup.getByRole("button", { name: "Register" }).click();

        await expect(registered).toBeVisible();

        const withPixie = {
            persona: ["Orpheus", "Apsaras", "Jack Frost", "Pixie"],
            log: ["4-21_level-12"],
            player_level: 12,
        };

        await expect.poll(() => device.read()).toMatchObject(withPixie);
        await expect.poll(() => account.read()).toMatchObject(withPixie);
    });
});
