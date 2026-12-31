import { SvelteSet } from "svelte/reactivity";

import { LOCALE } from "@constants";

import { NameFilter } from "@components/name-filter.svelte.js";

const anyOf = new Intl.ListFormat(LOCALE, { type: "disjunction" });

class AnyFilter {
    chosen = new SvelteSet();

    get isOn() {
        return this.chosen.size > 0;
    }

    get canClear() {
        return this.isOn;
    }

    get summary() {
        return anyOf.format(this.chosen);
    }

    has = (choice) => this.chosen.has(choice);

    clear = () => this.chosen.clear();

    toggle = (choice) => {
        this.has(choice) ? this.chosen.delete(choice) : this.chosen.add(choice);
    };

    matches = (candidate) => {
        const describesIt = (choice) => this.describes(candidate, choice);

        return !this.isOn || [...this.chosen].some(describesIt);
    };
}

export class LearnsFilter extends AnyFilter {
    title = "Learns";
    skillSearch = new NameFilter();

    get canClear() {
        return this.isOn || this.skillSearch.canClear;
    }

    clear = () => {
        this.chosen.clear();
        this.skillSearch.clear();
    };

    describes(persona, skill) {
        return persona.levelFor(skill) !== undefined;
    }
}

export class ArcanaFilter extends AnyFilter {
    title = "Arcana";

    describes(persona, arcana) {
        return persona.arcana === arcana;
    }
}

export class TypeFilter extends AnyFilter {
    title = "Type";

    describes(skill, type) {
        return skill.type === type;
    }
}

export class CostFilter extends AnyFilter {
    title = "Cost";

    describes(skill, resource) {
        return skill.cost?.resource === resource;
    }
}
