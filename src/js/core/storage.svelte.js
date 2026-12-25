import * as schema from "./schema.js";

// A save stored by an earlier version of the page names its fields
// registered, completed and savedAt
const parseSave = ({ registered, completed, savedAt, ...save }) => {
    return schema.Save.parse({
        persona: registered,
        log: completed,
        last_modified: savedAt,
        ...save,
    });
};

const isSameSet = (list, other) => {
    return new Set(list).symmetricDifference(new Set(other)).size === 0;
};

const isSameSave = (save, other) => {
    const isSameCompendium = isSameSet(save.persona, other.persona);
    const isSameCompleted = isSameSet(save.log, other.log);
    const isSameOwnedDLC = isSameSet(save.owned_dlc, other.owned_dlc);

    return isSameCompendium && isSameCompleted && isSameOwnedDLC;
};

export const isConflict = (deviceSave, accountSave) => {
    return deviceSave && accountSave && !isSameSave(deviceSave, accountSave);
};

export class Device {
    static #key = "p3r-companion";

    static read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return saved ? parseSave(saved) : null;
    }

    static write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
    }
}

export class Account {
    static #name = "p3r-companion";
    static #timeLimit = 10_000;

    #document;
    #lastWrite = Promise.resolve();

    constructor(document, saved) {
        this.#document = document;
        this.saved = saved;
    }

    static async connect() {
        let timer;

        const answered = Account.#read().catch(() => null);

        const timeUp = new Promise((resolve) => {
            timer = setTimeout(() => resolve(null), Account.#timeLimit);
        });

        try {
            return await Promise.race([answered, timeUp]);
        } finally {
            clearTimeout(timer);
        }
    }

    static async #read() {
        const document = await Account.#playerDocument();

        if (!document) return null;

        const snapshot = await document.get();

        if (snapshot.metadata.fromCache) return null;

        const saved = snapshot.exists ? parseSave(snapshot.data()) : null;

        return new Account(document, saved);
    }

    static async #playerDocument() {
        if (!window.claude) return null;

        const [db, user] = await Promise.all([
            window.claude.use("db"),
            window.claude.use("user"),
        ]);

        if (!db || !user) return null;

        const id = await user.id();

        return db.doc(`data/users/${id}/${Account.#name}`);
    }

    write(save) {
        const send = () => this.#document.set(save);

        this.#lastWrite = this.#lastWrite.then(send).catch(console.error);

        return this.#lastWrite;
    }
}

export class Conflict {
    #account;

    constructor(deviceSave, account) {
        this.deviceSave = deviceSave;
        this.accountSave = account.saved;
        this.#account = account;
    }

    async resolve(save) {
        Device.write(save);
        await this.#account.write(save);
    }
}
