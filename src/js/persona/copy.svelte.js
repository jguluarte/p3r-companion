import { SvelteMap } from "svelte/reactivity";

export class PersonaCopy {
    constructor({ level, stats }) {
        this.level = $state(level);
        this.stats = new SvelteMap(stats);
    }

    isEdited({ level, stats }) {
        const isStatEdited = ([stat, value]) => this.stats.get(stat) !== value;

        return this.level !== level || [...stats].some(isStatEdited);
    }
}
