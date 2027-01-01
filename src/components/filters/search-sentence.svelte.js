import { SvelteSet } from "svelte/reactivity";

import { AFFINITY, CONJUNCTION, RESISTIBLE_ELEMENT } from "@constants";

import { NameFilter } from "@components/name-filter.svelte.js";

import { anyOf } from "./any-filter.svelte.js";
import { PersonaSearch } from "./persona-search.svelte.js";

class IncludesRule {
    includes = $state([]);

    #sentence;

    constructor(sentence, field) {
        this.#sentence = sentence;
        this.field = field;
    }

    get isBlank() {
        return this.includes.length === 0;
    }

    has(value) {
        return this.includes.includes(value);
    }

    toggle(value) {
        const others = this.includes.filter((v) => v !== value);

        this.includes = this.has(value) ? others : [...others, value];
        this.#sentence.revise(this);
    }

    clear = () => {
        this.includes = [];
        this.#sentence.revise(this);
    };

    capture() {
        return { field: this.field, includes: [...this.includes] };
    }

    restore({ includes }) {
        this.includes = includes;
        this.#sentence.revise(this);
    }
}

export class AffinityRule extends IncludesRule {
    get element() {
        return this.field;
    }

    get title() {
        return this.element;
    }

    get affinities() {
        return Object.values(AFFINITY).filter((a) => this.has(a));
    }

    get summary() {
        return anyOf.format(this.affinities);
    }
}

export class LearnsRule extends IncludesRule {
    title = "Learns";

    get summary() {
        return this.field;
    }

    toggle() {
        super.toggle(true);
    }
}

class ArcanaRule extends IncludesRule {
    title = "Arcana";

    constructor(sentence) {
        super(sentence, "arcana");
    }

    get canClear() {
        return !this.isBlank;
    }

    get summary() {
        return anyOf.format(this.includes);
    }

    describes(persona, arcana) {
        return persona.arcana === arcana;
    }
}

class NameRule {
    title = "Name";
    field = "name";
    filter = "contains";

    #text = $state("");
    #sentence;

    constructor(sentence) {
        this.#sentence = sentence;
    }

    get text() {
        return this.#text;
    }

    set text(text) {
        this.#text = text;
        this.#sentence.revise(this);
    }

    get value() {
        return this.#text.trim();
    }

    get summary() {
        return this.value;
    }

    get isBlank() {
        return this.value === "";
    }

    get canClear() {
        return !this.isBlank;
    }

    clear = () => (this.text = "");

    capture() {
        return { field: this.field, text: this.text };
    }

    restore({ text }) {
        this.text = text;
    }
}

export class SearchedSkills {
    title = "Learns";
    skillSearch = new NameFilter();

    #sentence;

    constructor(sentence) {
        this.#sentence = sentence;
    }

    get #rules() {
        return this.#sentence.every(LearnsRule);
    }

    get canClear() {
        return this.#rules.length > 0 || this.skillSearch.canClear;
    }

    #ruleFor(skill) {
        return this.#sentence.ruleFor(LearnsRule, skill);
    }

    has = (skill) => !this.#ruleFor(skill).isBlank;

    toggle = (skill) => this.#ruleFor(skill).toggle();

    clear = () => {
        this.#rules.forEach((rule) => rule.clear());
        this.skillSearch.clear();
    };

    describes(persona, skill) {
        return persona.levelFor(skill) !== undefined;
    }
}

export class SearchedAffinities {
    chosen = new SvelteSet();

    #sentence;

    constructor(sentence) {
        this.#sentence = sentence;
    }

    get #rules() {
        return this.#sentence.every(AffinityRule);
    }

    get #chosenRules() {
        return [...this.chosen].map((element) => this.#ruleFor(element));
    }

    get canClear() {
        return this.#rules.length > 0 || this.chosen.size > 0;
    }

    #ruleFor(element) {
        return this.#sentence.ruleFor(AffinityRule, element);
    }

    isChosen = (element) => this.chosen.has(element);

    affinitiesTo = (element) => this.#ruleFor(element).affinities;

    has = (affinity) => {
        const rules = this.#chosenRules;

        return rules.length > 0 && rules.every((rule) => rule.has(affinity));
    };

    choose = (element) => {
        if (this.isChosen(element)) return this.chosen.delete(element);

        const hasAffinities = this.#chosenRules.some((rule) => !rule.isBlank);

        if (hasAffinities) this.chosen.clear();
        this.chosen.add(element);
    };

    toggle = (affinity) => {
        this.#chosenRules.forEach((rule) => rule.toggle(affinity));
    };

    edit = (rule) => {
        this.chosen.clear();

        if (this.#rules.includes(rule)) this.chosen.add(rule.element);
    };

    clear = () => {
        this.#rules.forEach((rule) => rule.clear());
        this.chosen.clear();
    };
}

// two rules on their way into one clause: the second joins the first
class Grouping {
    isOpen = $state(false);

    #first = $state();
    #sentence;

    constructor(sentence) {
        this.#sentence = sentence;
    }

    get isOffered() {
        return this.#sentence.conditions.length > 2;
    }

    startsWith = (rule) => rule === this.#first;

    toggle = () => (this.isOpen ? this.close() : (this.isOpen = true));

    add(rule) {
        if (!this.#first) return (this.#first = rule);
        if (!this.startsWith(rule)) this.#sentence.join(this.#first, rule);

        this.close();
    }

    close() {
        this.isOpen = false;
        this.#first = undefined;
    }
}

const orClause = (rules) => new PersonaSearch({ glue: CONJUNCTION.or, rules });

export class SearchSentence extends PersonaSearch {
    nameRule = new NameRule(this);
    arcanaRule = new ArcanaRule(this);
    grouping = new Grouping(this);

    get #said() {
        return this.rules.flatMap((clause) => clause.rules);
    }

    get conditions() {
        const joined = ({ rules }) =>
            rules.map((rule, i) => ({
                rule,
                conjunction: i ? CONJUNCTION.or : CONJUNCTION.and,
            }));

        return this.rules.flatMap(joined);
    }

    every(Rule) {
        return this.#said.filter((rule) => rule instanceof Rule);
    }

    ruleFor(Rule, field) {
        const said = this.every(Rule).find((rule) => rule.field === field);

        return said ?? new Rule(this, field);
    }

    revise(rule) {
        this.grouping.close();

        if (rule.isBlank) return this.remove(rule);
        if (this.#said.includes(rule)) return;

        this.rules.push(orClause([rule]));
    }

    toggleConjunction(rule) {
        const clause = this.#clauseWith(rule);
        const startsClause = clause.rules[0] === rule;

        startsClause ? this.#merge(clause) : this.#split(clause, rule);
    }

    join(rule, other) {
        const clause = this.#clauseWith(rule);

        this.remove(other);
        clause.rules.push(other);
    }

    capture() {
        return this.conditions.map(({ rule, conjunction }) => ({
            ...rule.capture(),
            conjunction,
        }));
    }

    restore(conditions) {
        for (const condition of conditions) {
            const rule = this.#ruleOn(condition.field);

            rule.restore(condition);

            if (condition.conjunction === CONJUNCTION.or) {
                this.toggleConjunction(rule);
            }
        }
    }

    #ruleOn(field) {
        if (field === this.nameRule.field) return this.nameRule;
        if (field === this.arcanaRule.field) return this.arcanaRule;

        const isElement = field in RESISTIBLE_ELEMENT;

        return this.ruleFor(isElement ? AffinityRule : LearnsRule, field);
    }

    #clauseWith(rule) {
        return this.rules.find((clause) => clause.rules.includes(rule));
    }

    #merge(clause) {
        const previous = this.rules[this.rules.indexOf(clause) - 1];

        previous.rules.push(...clause.rules);
        this.rules = this.rules.filter((c) => c !== clause);
    }

    #split(clause, rule) {
        const start = clause.rules.indexOf(rule);
        const rest = orClause(clause.rules.slice(start));

        clause.rules = clause.rules.slice(0, start);
        this.rules.splice(this.rules.indexOf(clause) + 1, 0, rest);
    }
}
