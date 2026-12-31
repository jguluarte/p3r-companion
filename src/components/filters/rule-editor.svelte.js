import { SvelteSet } from "svelte/reactivity";

import { NameFilter } from "@components/name-filter.svelte.js";

import {
    ArcanaRule,
    LearnsRule,
    AffinityRule,
} from "./persona-search.svelte.js";

class RuleEditor {
    #search;

    constructor(search) {
        this.#search = search;
    }

    get group() {
        return this.#search.editedGroup;
    }

    get rules() {
        return this.group.rules.filter((rule) => rule instanceof this.Rule);
    }

    get canClear() {
        return this.rules.length > 0;
    }

    remove = (rule) => this.#search.remove(rule);

    clear = () => this.rules.forEach(this.remove);
}

export class LearnsEditor extends RuleEditor {
    Rule = LearnsRule;

    title = "Learns";
    skillSearch = new NameFilter();

    get canClear() {
        return super.canClear || this.skillSearch.canClear;
    }

    has = (skill) => this.#ruleFor(skill) !== undefined;

    toggle = (skill) => {
        const rule = this.#ruleFor(skill);

        rule ? this.remove(rule) : this.group.add(new LearnsRule(skill));
    };

    clear = () => {
        this.rules.forEach(this.remove);
        this.skillSearch.clear();
    };

    describes(persona, skill) {
        return persona.levelFor(skill) !== undefined;
    }

    #ruleFor = (skill) => this.rules.find((r) => r.skill === skill);
}

export class ArcanaEditor extends RuleEditor {
    Rule = ArcanaRule;

    title = "Arcana";

    has = (arcana) => this.rules.some((rule) => rule.has(arcana));

    toggle = (arcana) => {
        const rule = this.rules[0] ?? this.group.add(new ArcanaRule());

        rule.has(arcana) ? rule.remove(arcana) : rule.add(arcana);

        if (rule.isEmpty) this.remove(rule);
    };

    describes(persona, arcana) {
        return persona.arcana === arcana;
    }
}

export class AffinityEditor extends RuleEditor {
    Rule = AffinityRule;

    chosen = new SvelteSet();

    #hasSetAffinity = false;

    get canClear() {
        return super.canClear || this.chosen.size > 0;
    }

    isChosen = (element) => this.chosen.has(element);

    choose = (element) => {
        const { chosen } = this;

        if (this.#hasSetAffinity) chosen.clear();
        this.#hasSetAffinity = false;

        chosen.has(element) ? chosen.delete(element) : chosen.add(element);
    };

    has = (affinity) => {
        const hasAffinity = (element) => this.#ruleFor(element)?.has(affinity);

        return this.chosen.size > 0 && [...this.chosen].every(hasAffinity);
    };

    toggle = (affinity) => {
        this.has(affinity) ? this.#unset(affinity) : this.#set(affinity);

        this.#hasSetAffinity = true;
    };

    clear = () => {
        this.rules.forEach(this.remove);
        this.chosen.clear();
    };

    #set(affinity) {
        const rules = [...this.chosen].map(this.#findOrAddRule);

        rules.forEach((rule) => rule.add(affinity));
    }

    #unset(affinity) {
        const rules = [...this.chosen].map(this.#ruleFor);

        rules.forEach((rule) => rule.remove(affinity));
        rules.filter((rule) => rule.isEmpty).forEach(this.remove);
    }

    #ruleFor = (element) => this.rules.find((r) => r.element === element);

    #findOrAddRule = (element) =>
        this.#ruleFor(element) ?? this.group.add(new AffinityRule(element));
}
