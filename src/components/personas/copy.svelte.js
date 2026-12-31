import { SvelteMap } from "svelte/reactivity";

import { MAX_MOVES } from "@constants";

const isSameList = (first, second) =>
    first.length === second.length &&
    first.every((value, index) => value === second[index]);

export class Copy {
    #level = $state();
    moves = $state();

    constructor(persona, { level = persona.level, stats = {}, moves } = {}) {
        const { innate } = persona.moveset;
        const entered = Object.entries(stats);

        this.persona = persona;
        this.#level = level;
        this.stats = new SvelteMap([...persona.stats, ...entered]);
        this.moves = moves ?? [...innate, ...this.#learnedBetween(0, level)];
    }

    get level() {
        return this.#level;
    }

    set level(level) {
        const learned = this.#learnedBetween(this.#level, level);
        const unlearned = this.#learnedBetween(level, this.#level);

        const kept = this.moves.filter((move) => !unlearned.includes(move));
        const gained = learned.filter((move) => !kept.includes(move));

        this.moves = [...kept, ...gained].slice(0, MAX_MOVES);
        this.#level = level;
    }

    #learnedBetween(passed, reached) {
        const isBetween = ([level]) => passed < level && level <= reached;
        const { levels } = this.persona.moveset;

        return [...levels].filter(isBetween).flatMap(([, moves]) => moves);
    }

    learn(move) {
        this.moves.push(move);
    }

    forget(move) {
        this.moves = this.moves.filter((known) => known !== move);
    }

    get hasFreeSlot() {
        return this.moves.length < MAX_MOVES;
    }

    get moveset() {
        const { innate, levels } = this.persona.moveset;
        const own = [innate, ...levels.values()].flat();

        const knows = (move) => this.moves.includes(move);
        const dropForgotten = ([level, moves]) => [
            level,
            level > this.level ? moves : moves.filter(knows),
        ];

        return {
            innate: innate.filter(knows),
            levels: new SvelteMap([...levels].map(dropForgotten)),
            inherited: this.moves.filter((move) => !own.includes(move)),
        };
    }

    matches(other) {
        const stats = [...this.stats.values()];
        const hasSameStats = isSameList(stats, [...other.stats.values()]);
        const hasSameMoves = isSameList(this.moves, other.moves);

        return this.level === other.level && hasSameStats && hasSameMoves;
    }

    get isDefault() {
        return this.matches(new Copy(this.persona));
    }

    duplicate() {
        const stats = Object.fromEntries(this.stats);
        const moves = [...this.moves];

        return new Copy(this.persona, { level: this.level, stats, moves });
    }
}

class Carried {
    #copies = new SvelteMap();

    get copies() {
        return [...this.#copies.values()];
    }

    get(persona) {
        return this.#copies.get(persona.name);
    }

    add(copy) {
        this.#copies.set(copy.persona.name, copy);
    }

    remove(persona) {
        this.#copies.delete(persona.name);
    }

    clear() {
        this.#copies.clear();
    }
}

class Registered {
    #copies = new SvelteMap();

    get(persona) {
        return this.#copies.get(persona.name) ?? new Copy(persona);
    }

    add(copy) {
        this.#copies.set(copy.persona.name, copy);
    }

    isBehind(copy) {
        return !copy.matches(this.get(copy.persona));
    }

    clear() {
        this.#copies.clear();
    }
}

export const carried = new Carried();
export const registered = new Registered();
