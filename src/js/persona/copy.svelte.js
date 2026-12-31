import { SvelteMap } from "svelte/reactivity";

export class PersonaCopy {
    static moveLimit = 8;

    constructor({ level, stats, moves }) {
        this.level = $state(level);
        this.stats = new SvelteMap(stats);
        this.moves = $state([...moves]);
    }

    static fromDefault({ level, stats, moveset }) {
        return new PersonaCopy({ level, stats, moves: moveset.innate });
    }

    get canLearn() {
        return this.moves.length < PersonaCopy.moveLimit;
    }

    knows(move) {
        return this.moves.includes(move);
    }

    learn(move) {
        this.moves.push(move);
    }

    forget(move) {
        this.moves = this.moves.filter((known) => known !== move);
    }

    get saved() {
        return {
            level: this.level,
            stats: [...this.stats],
            moves: [...this.moves],
        };
    }
}
