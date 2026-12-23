import { vi } from "vitest";

class Snapshot {
    #data;

    constructor(data, fromCache) {
        this.#data = data;
        this.exists = data !== null;
        this.metadata = { fromCache };
    }

    data() {
        return this.#data;
    }
}

class FakeDoc {
    sent = [];
    stored = null;

    isSlow = false;
    isAnsweringFromCache = false;
    isRefusingReads = false;
    isRefusingWrites = false;

    async get() {
        if (this.isSlow) return new Promise(() => {});
        if (this.isRefusingReads) throw new Error("The read was refused");

        return new Snapshot(this.stored, this.isAnsweringFromCache);
    }

    async set(data) {
        this.sent.push(data);

        if (this.isSlow) return new Promise(() => {});
        if (this.isRefusingWrites) throw new Error("The write was refused");

        this.stored = data;
    }
}

class FakeDb {
    #docs = {};

    doc(path) {
        return (this.#docs[path] ??= new FakeDoc());
    }
}

class FakeUser {
    #id;

    constructor(id) {
        this.#id = id;
    }

    async id() {
        return this.#id;
    }
}

export class FakeClaude {
    #capabilities;

    constructor(capabilities, playerDoc) {
        this.#capabilities = capabilities;
        this.playerDoc = playerDoc;
    }

    async use(name) {
        return this.#capabilities[name] ?? null;
    }
}

export function installFakeClaude() {
    const db = new FakeDb();
    const player = "player-1";
    const user = new FakeUser(player);
    const playerDoc = db.doc(`data/users/${player}/p3r-companion`);
    const claude = new FakeClaude({ db, user }, playerDoc);

    vi.stubGlobal("claude", claude);

    return claude;
}

export function removeFakeClaude() {
    vi.unstubAllGlobals();
}
