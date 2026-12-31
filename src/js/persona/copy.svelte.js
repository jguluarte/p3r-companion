import { SvelteMap } from "svelte/reactivity";

import { MAX_MOVES } from "@constants";

function ownMoves({ moveset }, level) {
    const learned = [...moveset.levels].filter(([at]) => at <= level);

    return [moveset.innate, ...learned.map(([, names]) => names)].flat();
}

export class Copy {
    level = $state();
    moves = $state();

    constructor(persona, { level = persona.level, stats = {}, moves } = {}) {
        const enteredStats = Object.entries(stats);

        this.persona = persona;

        this.level = level;
        this.stats = new SvelteMap([...persona.stats, ...enteredStats]);
        this.moves = [...(moves ?? ownMoves(persona, level))];
    }

    toJSON() {
        const { level, moves } = this;

        return { level, stats: Object.fromEntries(this.stats), moves };
    }

    duplicate() {
        return new Copy(this.persona, this.toJSON());
    }

    matches(other) {
        return JSON.stringify(this) === JSON.stringify(other);
    }

    get isDefault() {
        return this.matches(new Copy(this.persona));
    }

    raiseLevel() {
        this.level += 1;
        this.#movesLearnedAt(this.level).forEach((name) => this.learn(name));
    }

    lowerLevel() {
        this.#movesLearnedAt(this.level).forEach((name) => this.forget(name));
        this.level -= 1;
    }

    #movesLearnedAt(level) {
        return this.persona.moveset.levels.get(level) ?? [];
    }

    knows(name) {
        return this.moves.includes(name);
    }

    get isFull() {
        return this.moves.length === MAX_MOVES;
    }

    learn(name) {
        if (this.knows(name) || this.isFull) return;

        this.moves.push(name);
    }

    forget(name) {
        this.moves = this.moves.filter((move) => move !== name);
    }

    get added() {
        const isOwn = (name) => this.persona.levelFor(name) !== undefined;

        return this.moves.filter((name) => !isOwn(name));
    }

    get moveset() {
        const { innate, levels } = this.persona.moveset;

        const known = (names) => names.filter((name) => this.knows(name));
        const knownAt = ([level, names]) => [level, known(names)];

        return {
            innate: known(innate),
            levels: new SvelteMap([...levels].map(knownAt)),
            added: this.added,
        };
    }
}

export function copiesByName(personas, enteredByName = {}) {
    const copies = new SvelteMap();

    for (const [name, entered] of Object.entries(enteredByName)) {
        copies.set(name, new Copy(personas.get(name), entered));
    }

    return copies;
}
