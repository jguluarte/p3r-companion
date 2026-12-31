import { SvelteMap, SvelteSet } from "svelte/reactivity";

import {
    LOCALE,
    AFFINITY,
    RESOURCE,
    MIN_LEVEL,
    MAX_LEVEL,
    SKILL_TYPE,
    RESISTIBLE_ELEMENT,
} from "@constants";
import { NameFilter } from "@components/name-filter.svelte.js";

const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);

class ChosenValues {
    chosen = new SvelteSet();

    get isActive() {
        return this.chosen.size > 0;
    }

    clear = () => this.chosen.clear();

    toggle(value) {
        const { chosen } = this;

        chosen.has(value) ? chosen.delete(value) : chosen.add(value);
    }
}

export class ValueFilter extends ChosenValues {
    constructor(order, valueFor) {
        super();

        this.order = order;
        this.valueFor = valueFor;
    }

    values(entries) {
        const present = entries.map(this.valueFor);

        return this.order.filter((value) => present.includes(value));
    }

    matches = (entry) => {
        return !this.isActive || this.chosen.has(this.valueFor(entry));
    };
}

export class LearnsFilter extends ChosenValues {
    constructor(skills) {
        super();

        this.skills = skills;
    }

    values(personas) {
        const isLearned = ({ name }) => personas.some((p) => p.learns(name));

        return this.skills.filter(isLearned).sort(byName);
    }

    matches = (persona) => {
        return [...this.chosen].every(({ name }) => persona.learns(name));
    };
}

export class LevelFilter {
    lowest = $state(null);
    highest = $state(null);

    get isActive() {
        return this.lowest !== null || this.highest !== null;
    }

    clear = () => {
        this.lowest = null;
        this.highest = null;
    };

    matches = ({ level }) => {
        const lowest = this.lowest ?? MIN_LEVEL;
        const highest = this.highest ?? MAX_LEVEL;

        return lowest <= level && level <= highest;
    };
}

class ColumnFilters {
    get isActive() {
        return this.all.some((filter) => filter.isActive);
    }

    clear = () => this.all.forEach((filter) => filter.clear());

    matches = (entry) => this.all.every((filter) => filter.matches(entry));
}

const affinities = Object.values(AFFINITY);
const elements = Object.values(RESISTIBLE_ELEMENT);

const affinityFilter = (element) =>
    new ValueFilter(affinities, (persona) => persona.affinityTo(element));

export class PersonaFilters extends ColumnFilters {
    name = new NameFilter();
    level = new LevelFilter();

    constructor({ arcana, skills }) {
        super();

        this.arcana = new ValueFilter(
            [...arcana.keys()],
            (persona) => persona.arcana,
        );
        this.learns = new LearnsFilter([...skills.values()]);
        this.affinities = new SvelteMap(
            elements.map((element) => [element, affinityFilter(element)]),
        );
    }

    get all() {
        const { name, level, arcana, learns, affinities } = this;

        return [name, level, arcana, learns, ...affinities.values()];
    }
}

const skillTypes = Object.values(SKILL_TYPE);
const resources = Object.values(RESOURCE);

export class SkillFilters extends ColumnFilters {
    name = new NameFilter();
    type = new ValueFilter(skillTypes, (skill) => skill.type);
    cost = new ValueFilter(resources, (skill) => skill.cost?.resource);

    all = [this.name, this.type, this.cost];
}
