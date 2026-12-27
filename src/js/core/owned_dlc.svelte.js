import { SvelteSet } from "svelte/reactivity";

export class OwnedDLC {
    #ids;
    #hasAll;
    #save;

    constructor(saved, save) {
        this.#ids = new SvelteSet(saved?.owned_dlc);
        this.#hasAll = $state(saved?.has_all_dlc ?? false);
        this.#save = save;
    }

    has(dlc) {
        return this.#hasAll || this.#ids.has(dlc.id);
    }

    add(dlc) {
        this.#ids.add(dlc.id);
        this.#save();
    }

    remove(dlc) {
        this.#ids.delete(dlc.id);
        this.#save();
    }

    get hasAll() {
        return this.#hasAll;
    }

    set hasAll(has) {
        this.#hasAll = has;
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }

    get saved() {
        return { owned_dlc: this.ids, has_all_dlc: this.#hasAll };
    }
}
