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

export class FakeDocument {
    #data = null;
    #listeners = [];

    isOffline = false;
    written = [];

    async get() {
        return this.#snapshot();
    }

    async set(data) {
        if (this.isOffline) return new Promise(() => {});

        this.written.push(data);
        this.#store(data);
    }

    onSnapshot(listener) {
        this.#listeners.push(listener);
        listener(this.#snapshot());
    }

    closePage() {
        this.#listeners = [];
    }

    saveFromAnotherDevice(data) {
        this.#store(data);
    }

    #store(data) {
        this.#data = Object.freeze(structuredClone(data));

        for (const listener of this.#listeners) listener(this.#snapshot());
    }

    #snapshot() {
        return new Snapshot(this.#data, this.isOffline);
    }
}

export class FakeDb {
    #documents = {};

    doc(path) {
        return (this.#documents[path] ??= new FakeDocument());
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

    constructor(capabilities = {}) {
        this.#capabilities = capabilities;
    }

    async use(name) {
        return this.#capabilities[name] ?? null;
    }
}
