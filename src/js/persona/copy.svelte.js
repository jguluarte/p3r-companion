import { SvelteMap } from "svelte/reactivity";

export class PersonaCopy {
    constructor({ level, stats, moves }) {
        this.level = $state(level);
        this.stats = new SvelteMap(stats);
        this.moves = $state([...moves]);
    }

    static fromDefault({ level, stats, moveset }) {
        return new PersonaCopy({ level, stats, moves: moveset.innate });
    }

    get saved() {
        return {
            level: this.level,
            stats: [...this.stats],
            moves: [...this.moves],
        };
    }
}
