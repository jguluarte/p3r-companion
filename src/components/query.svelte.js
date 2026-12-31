import { NameFilter } from "@components/name-filter.svelte.js";

const byField = ({ field }) => field;
const groupByField = (filters) => [...Map.groupBy(filters, byField).values()];

const anyMatches = (item) => (filters) =>
    filters.some((filter) => filter.matches(item));

export class Query {
    #offered;
    #searchable;

    nameFilter = new NameFilter();
    filters = $state.raw([]);

    alternatives = $derived(groupByField(this.filters));

    suggestions = $derived.by(() => {
        if (!this.nameFilter.text.trim()) return [];

        return this.#offered()
            .filter(this.#isSuggested)
            .map((filter) => ({ filter, count: this.#countWith(filter) }))
            .filter(({ count }) => count);
    });

    constructor(offered, searchable) {
        this.#offered = offered;
        this.#searchable = searchable;
    }

    has = (filter) => this.filters.includes(filter);

    add(filter) {
        this.filters = [...this.filters, filter];
    }

    addSuggested(filter) {
        this.add(filter);
        this.nameFilter.text = "";
    }

    remove(filter) {
        this.filters = this.filters.filter((added) => added !== filter);
    }

    matches = (item) => {
        const isNamed = this.nameFilter.matchesAny(item);

        return isNamed && this.alternatives.every(anyMatches(item));
    };

    #isSuggested = (filter) =>
        !this.has(filter) && filter.isSuggestedBy(this.nameFilter.text);

    #countWith(filter) {
        const alternatives = groupByField([...this.filters, filter]);
        const matches = (item) => alternatives.every(anyMatches(item));

        return this.#searchable().filter(matches).length;
    }
}
