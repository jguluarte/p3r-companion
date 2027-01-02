import { SvelteMap } from "svelte/reactivity";

export class PersonaCopy {
    constructor({ level, stats }) {
        this.level = $state(level);
        this.stats = new SvelteMap(stats);
    }

    matches({ level, stats }) {
        const isSameStat = ([stat, value]) => this.stats.get(stat) === value;

        return this.level === level && [...stats].every(isSameStat);
    }
}
