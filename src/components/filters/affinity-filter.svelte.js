import { SvelteMap } from "svelte/reactivity";

import { AFFINITY, LOCALE, RESISTIBLE_ELEMENT } from "@constants";

const allOf = new Intl.ListFormat(LOCALE, { type: "conjunction" });

const { weak, normal, resist, repel, drain } = AFFINITY;

export const affinityScale = [
    weak,
    normal,
    resist,
    AFFINITY.null,
    repel,
    drain,
];

const rank = (affinity) => affinityScale.indexOf(affinity);

class AffinityRange {
    constructor(...affinities) {
        const ranks = affinities.map(rank);
        const lowest = Math.min(...ranks);
        const highest = Math.max(...ranks);

        this.affinities = affinityScale.slice(lowest, highest + 1);
    }

    get lowest() {
        return this.affinities.at(0);
    }

    get highest() {
        return this.affinities.at(-1);
    }

    get name() {
        if (this.lowest === this.highest) return this.lowest;
        if (this.highest === drain) return `${this.lowest} or better`;

        return `${this.lowest} to ${this.highest}`;
    }

    includes = (affinity) => this.affinities.includes(affinity);

    equals = (range) => this.name === range?.name;

    stretch = (affinity) => new AffinityRange(...this.affinities, affinity);

    static compare(a, b) {
        const byLowest = rank(a.lowest) - rank(b.lowest);
        const byHighest = rank(a.highest) - rank(b.highest);

        return byLowest || byHighest;
    }
}

class AffinityEntry {
    constructor(range, asked) {
        this.range = range;
        this.asked = asked;
    }

    get title() {
        return this.range.name;
    }

    get elements() {
        return Object.values(RESISTIBLE_ELEMENT).filter(this.has);
    }

    get isOn() {
        return this.elements.length > 0;
    }

    get summary() {
        return allOf.format(this.elements);
    }

    has = (element) => this.range.equals(this.asked.get(element));

    clear = () => this.elements.forEach((e) => this.asked.delete(e));

    toggle = (element) => {
        this.has(element)
            ? this.asked.delete(element)
            : this.asked.set(element, this.range);
    };
}

export class AffinityFilter {
    asked = new SvelteMap();
    held = $state(null);

    get heldEntry() {
        return this.held && this.#entryFor(this.held);
    }

    get entries() {
        const ranges = [...this.asked.values(), this.held].filter(Boolean);
        const isFirst = (range, at) => ranges.findIndex(range.equals) === at;

        return ranges
            .filter(isFirst)
            .toSorted(AffinityRange.compare)
            .map(this.#entryFor);
    }

    isHolding = (affinity) => this.held?.includes(affinity) ?? false;

    toggle = (affinity) => {
        this.held = this.#nextRange(affinity);
    };

    matches = (persona) => {
        const isInRange = ([element, range]) => {
            return range.includes(persona.affinityTo(element));
        };

        return [...this.asked].every(isInRange);
    };

    #entryFor = (range) => new AffinityEntry(range, this.asked);

    #nextRange(affinity) {
        const pressed = new AffinityRange(affinity);
        const stretched = this.held?.stretch(affinity);

        if (pressed.equals(this.held)) return null;
        if (this.#isStretchable && !this.isHolding(affinity)) return stretched;

        return pressed;
    }

    get #isStretchable() {
        return this.held !== null && !this.heldEntry.isOn;
    }
}
