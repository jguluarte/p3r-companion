import { SvelteMap } from "svelte/reactivity";

export class PersonaCopy {
    static maxMoves = 8;

    constructor({ level, stats, moves }) {
        this.level = $state(level);
        this.stats = new SvelteMap(stats);
        this.moves = $state([...moves]);
    }

    static fromDefault({ level, stats, moveset }) {
        return new PersonaCopy({ level, stats, moves: moveset.innate });
    }

    get canLearnMore() {
        return this.moves.length < PersonaCopy.maxMoves;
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
