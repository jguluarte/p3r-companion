import { SvelteSet } from "svelte/reactivity";

export class OwnedDLC {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SvelteSet(ids);
        this.#save = save;
    }

    has(id) {
        return this.#ids.has(id);
    }

    add(id) {
        this.#ids.add(id);
        this.#save();
    }

    remove(id) {
        this.#ids.delete(id);
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }
}
