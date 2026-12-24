import { SvelteSet } from "svelte/reactivity";

export class OwnedPacks {
    #ids;

    constructor(ids) {
        this.#ids = new SvelteSet(ids);
    }

    has(pack) {
        return this.#ids.has(pack.id);
    }

    get ids() {
        return [...this.#ids];
    }
}
