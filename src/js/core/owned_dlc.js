import { SvelteSet } from "svelte/reactivity";

export class OwnedDLC {
    #ids;

    constructor(ids) {
        this.#ids = new SvelteSet(ids);
    }

    get ids() {
        return [...this.#ids];
    }
}
