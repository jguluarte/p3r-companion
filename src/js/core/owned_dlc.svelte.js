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

    has(pack) {
        return this.#hasAll || this.#ids.has(pack.id);
    }

    add(pack) {
        this.#ids.add(pack.id);
        this.#save();
    }

    remove(pack) {
        this.#ids.delete(pack.id);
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
