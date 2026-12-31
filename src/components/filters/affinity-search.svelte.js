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

class AffinityGroup extends PersonaSearch {
    #search;

    constructor(search) {
        super();

        this.#search = search;
    }

    get elements() {
        return this.rules.map((rule) => rule.field);
    }

    get affinities() {
        return this.rules[0]?.includes ?? [];
    }

    reopen = () => this.#search.reopen(this);

    ruleFor = (element) => this.rules.find((rule) => rule.field === element);

    toggle(affinity) {
        const others = this.affinities.filter((a) => a !== affinity);
        const isAdding = !this.affinities.includes(affinity);
        const affinities = isAdding ? [...others, affinity] : others;

        for (const rule of this.rules) rule.includes = affinities;
    }
}

export class AffinitySearch {
    #search;
    #open = $state();

    constructor(search) {
        this.#search = search;
        this.#open = new AffinityGroup(this);
    }

    get #groups() {
        const isMine = (group) => group instanceof AffinityGroup;
        const searched = this.#search.rules.filter(isMine);

        return searched.includes(this.#open)
            ? searched
            : [...searched, this.#open];
    }

    get elements() {
        return this.#open.elements;
    }

    get affinities() {
        return this.#open.affinities;
    }

    get canClear() {
        return this.#groups.some((group) => !group.isEmpty);
    }

    clear = () => {
        this.#groups.forEach((group) => this.#search.remove(group));
        this.#open = new AffinityGroup(this);
    };

    isPressed = (element) => this.elements.includes(element);

    hasAffinity = (affinity) => this.affinities.includes(affinity);

    affinitiesTo = (element) => {
        const rule = this.#groupWith(element)?.ruleFor(element);

        return rule?.includes ?? [];
    };

    reopen(group) {
        this.#open = group;
    }

    press = (element) => {
        const group = this.#groupWith(element);

        if (!group) return this.#add(element);
        if (group !== this.#open) return this.reopen(group);

        group.remove(group.ruleFor(element));

        if (group.isEmpty) this.#search.remove(group);
    };

    toggleAffinity = (affinity) => {
        const group = this.#open;

        group.toggle(affinity);

        if (group.affinities.length === 0) return this.#search.remove(group);

        this.#search.add(group);
    };

    #groupWith(element) {
        return this.#groups.find((group) => group.ruleFor(element));
    }

    #add(element) {
        if (this.affinities.length) this.#open = new AffinityGroup(this);

        this.#open.rules.push(new AffinityRule(element));
    }
}
