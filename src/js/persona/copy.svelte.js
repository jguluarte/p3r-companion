import { SvelteMap } from "svelte/reactivity";

import { MAX_LEVEL } from "@constants";

const MOST_MOVES = 8;
const LOWEST_STAT = 1;
const HIGHEST_STAT = 99;

export class Copy {
    level = $state();
    moves = $state();
    stats = new SvelteMap();

    constructor(persona, { level = persona.level, stats, moves } = {}) {
        this.persona = persona;

        this.level = level;
        this.moves = [...(moves ?? persona.moveset.knownAt(level))];

        for (const [stat, value] of persona.stats) {
            this.stats.set(stat, stats?.[stat] ?? value);
        }
    }

    duplicate() {
        const { level, moves } = this;
        const stats = Object.fromEntries(this.stats);

        return new Copy(this.persona, { level, stats, moves });
    }

    get isDefault() {
        const { persona } = this;
        const moves = persona.moveset.knownAt(persona.level);
        const stats = [...persona.stats.keys()];

        return (
            !this.hasEnteredLevel &&
            !stats.some(this.hasEntered) &&
            this.moves.join() === moves.join()
        );
    }

    get hasEnteredLevel() {
        return this.level !== this.persona.level;
    }

    get canLowerLevel() {
        return this.level > this.persona.level;
    }

    get canRaiseLevel() {
        return this.level < MAX_LEVEL;
    }

    lowerLevel = () => {
        this.persona.moveset.learnedAt(this.level).forEach(this.forget);
        this.level -= 1;
    };

    raiseLevel = () => {
        this.level += 1;
        this.persona.moveset.learnedAt(this.level).forEach(this.learn);
    };

    hasEntered = (stat) =>
        this.stats.get(stat) !== this.persona.stats.get(stat);

    canLower = (stat) => this.stats.get(stat) > LOWEST_STAT;
    canRaise = (stat) => this.stats.get(stat) < HIGHEST_STAT;

    lower = (stat) => this.stats.set(stat, this.stats.get(stat) - 1);
    raise = (stat) => this.stats.set(stat, this.stats.get(stat) + 1);

    get hasRoom() {
        return this.moves.length < MOST_MOVES;
    }

    knows = (move) => this.moves.includes(move);

    learn = (move) => {
        if (this.hasRoom && !this.knows(move)) this.moves.push(move);
    };

    forget = (move) => {
        this.moves = this.moves.filter((known) => known !== move);
    };
}
