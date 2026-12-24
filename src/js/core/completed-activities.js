import { SvelteSet } from "svelte/reactivity";

export class CompletedActivities {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SvelteSet(ids);
        this.#save = save;
    }

    isCompleted(activity) {
        return this.#ids.has(activity.id);
    }

    complete(activity) {
        this.#ids.add(activity.id);
        this.#save();
    }

    uncomplete(activity) {
        this.#ids.delete(activity.id);
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }
}
