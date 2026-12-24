import { SvelteSet } from "svelte/reactivity";

export class Schedule {
    #completed;
    #save;

    constructor(completed, save) {
        this.#completed = new SvelteSet(completed);
        this.#save = save;
    }

    isCompleted(activity) {
        return this.#completed.has(activity.id);
    }

    complete(activity) {
        this.#completed.add(activity.id);
        this.#save();
    }

    uncomplete(activity) {
        this.#completed.delete(activity.id);
        this.#save();
    }

    get completed() {
        return [...this.#completed];
    }
}
