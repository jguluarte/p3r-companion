import { GLUE } from "@constants";

import { NameFilter } from "@components/name-filter.svelte.js";

import { PersonaSearch } from "./persona-search.svelte.js";

class SkillRule {
    title = "Learns";
    includes = [true];

    constructor(skill) {
        this.field = skill;
    }

    get summary() {
        return this.field;
    }
}

export class LearnsSearch {
    title = "Learns";
    skillSearch = new NameFilter();

    #search;
    #group = $state(new PersonaSearch({ glue: GLUE.or }));

    constructor(search) {
        this.#search = search;
    }

    get canClear() {
        return !this.#group.isEmpty || this.skillSearch.canClear;
    }

    has = (skill) => this.#ruleFor(skill) !== undefined;

    clear = () => {
        this.#search.remove(this.#group);
        this.#group = new PersonaSearch({ glue: GLUE.or });

        this.skillSearch.clear();
    };

    toggle = (skill) => {
        const rule = this.#ruleFor(skill);

        if (rule) return this.#search.remove(rule);

        this.#group.rules.push(new SkillRule(skill));
        this.#search.add(this.#group);
    };

    describes(persona, skill) {
        return persona.levelFor(skill) !== undefined;
    }

    #ruleFor(skill) {
        return this.#group.rules.find((rule) => rule.field === skill);
    }
}
