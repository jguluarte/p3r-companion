import { SvelteSet } from "svelte/reactivity";

export class OwnedDLC {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SvelteSet(ids);
        this.#save = save;
    }

    has(pack) {
        return this.#ids.has(pack.id);
    }

    add(pack) {
        this.#ids.add(pack.id);
        this.#save();
    }

    remove(pack) {
        this.#ids.delete(pack.id);
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }
}
