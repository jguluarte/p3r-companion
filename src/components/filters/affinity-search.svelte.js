import { SvelteSet } from "svelte/reactivity";

import { LOCALE } from "@constants";

const conjunction = new Intl.ListFormat(LOCALE, { type: "conjunction" });

class AffinityFilter {
    isOn = true;

    #search;

    constructor(search, elements, affinity) {
        this.#search = search;

        this.elements = elements;
        this.affinity = affinity;
    }

    get title() {
        return this.affinity;
    }

    get summary() {
        return conjunction.format(this.elements);
    }

    has = (element) => this.elements.includes(element);

    clear = () => this.#search.remove(this);

    matches = (persona) => {
        const hasAffinity = (e) => persona.affinityTo(e) === this.affinity;

        return this.elements.every(hasAffinity);
    };
}

export class AffinitySearch {
    chosen = new SvelteSet();
    filters = new SvelteSet();

    get canClear() {
        return this.filters.size > 0 || this.chosen.size > 0;
    }

    clear = () => {
        this.filters.clear();
        this.chosen.clear();
    };

    affinityTo = (element) => {
        const hasElement = (filter) => filter.has(element);

        return [...this.filters].find(hasElement)?.affinity;
    };

    add(elements, affinity) {
        this.filters.add(new AffinityFilter(this, elements, affinity));
    }

    remove(filter) {
        this.filters.delete(filter);
    }
}
