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
    isOffline = false;
    isRefusingReads = false;
    isRefusingWrites = false;

    async get() {
        if (this.isSlow) return new Promise(() => {});
        if (this.isRefusingReads) throw new Error("The read was refused");

        return new Snapshot(this.stored, this.isOffline);
    }

    async set(data) {
        this.sent.push(data);

        if (this.isSlow) return new Promise(() => {});
        if (this.isRefusingWrites) throw new Error("The write was refused");

        this.stored = data;
    }
}

export class FakeDb {
    #docs = {};

    doc(path) {
        return (this.#docs[path] ??= new FakeDoc());
    }
}

export class FakeUser {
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

    constructor(capabilities) {
        this.#capabilities = capabilities;
    }

    async use(name) {
        return this.#capabilities[name] ?? null;
    }
}
