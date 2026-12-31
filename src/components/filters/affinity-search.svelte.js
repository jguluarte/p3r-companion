import { LOCALE } from "@constants";

import { PersonaSearch } from "./persona-search.svelte.js";

const anyOf = new Intl.ListFormat(LOCALE, { type: "disjunction" });

class AffinityRule {
    includes = $state([]);

    constructor(element) {
        this.field = element;
    }

    get title() {
        return this.field;
    }

    get summary() {
        return anyOf.format(this.includes);
    }
}

export class AffinitySearch {
    #search;
    #groups = $state([new PersonaSearch()]);

    constructor(search) {
        this.#search = search;
    }

    get #current() {
        return this.#groups.at(-1);
    }

    get elements() {
        return this.#current.rules.map((rule) => rule.field);
    }

    get affinities() {
        return this.#current.rules[0]?.includes ?? [];
    }

    get canClear() {
        return this.#groups.some((group) => !group.isEmpty);
    }

    clear = () => {
        this.#groups.forEach((group) => this.#search.remove(group));
        this.#groups = [new PersonaSearch()];
    };

    hasElement = (element) => this.elements.includes(element);

    hasAffinity = (affinity) => this.affinities.includes(affinity);

    toggleElement = (element) => {
        if (this.affinities.length) this.#groups.push(new PersonaSearch());

        const group = this.#current;
        const rule = group.rules.find((r) => r.field === element);

        rule ? group.remove(rule) : group.rules.push(new AffinityRule(element));
    };

    toggleAffinity = (affinity) => {
        const group = this.#current;
        const others = this.affinities.filter((a) => a !== affinity);
        const isAdding = !this.hasAffinity(affinity);
        const affinities = isAdding ? [...others, affinity] : others;

        for (const rule of group.rules) rule.includes = affinities;

        if (affinities.length === 0) return this.#search.remove(group);

        this.#search.add(group);
    };
}
