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

    get hasTooManyMoves() {
        return this.moves.length > PersonaCopy.moveLimit;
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

    changeLevel(level, { persona, registered }) {
        const reached = persona.movesLearnedBetween(this.level, level);
        const undone = persona.movesLearnedBetween(level, this.level);

        const isNew = (move) => !this.knows(move);
        const isUnsaved = (move) => !registered.knows(move);

        reached.filter(isNew).forEach((move) => this.learn(move));
        undone.filter(isUnsaved).forEach((move) => this.forget(move));

        this.level = level;
    }

    matches({ level, stats, moves }) {
        const hasStat = ([stat, value]) => this.stats.get(stat) === value;
        const knows = (move) => this.knows(move);

        const isSameLevel = this.level === level;
        const hasSameStats = [...stats].every(hasStat);
        const hasSameMoves =
            this.moves.length === moves.length && moves.every(knows);

        return isSameLevel && hasSameStats && hasSameMoves;
    }

    get saved() {
        return {
            level: this.level,
            stats: [...this.stats],
            moves: [...this.moves],
        };
    }
}
