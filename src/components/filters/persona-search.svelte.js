import { createFilter } from "@svar-ui/filter-store";

import { GLUE, RESISTIBLE_ELEMENT } from "@constants";

const elements = Object.values(RESISTIBLE_ELEMENT);

const otherGlue = { [GLUE.and]: GLUE.or, [GLUE.or]: GLUE.and };

function describe(persona) {
    const affinities = elements.map((e) => [e, persona.affinityTo(e)]);
    const skills = persona.moveset.skills.map((skill) => [skill, true]);

    return {
        name: persona.name,
        arcana: persona.arcana,
        ...Object.fromEntries(affinities),
        ...Object.fromEntries(skills),
    };
}

class AnyOfRule {
    values = $state([]);

    get isEmpty() {
        return this.values.length === 0;
    }

    has = (value) => this.values.includes(value);

    add(value) {
        if (!this.has(value)) this.values.push(value);
    }

    remove(value) {
        this.values = this.values.filter((v) => v !== value);
    }
}

export class AffinityRule extends AnyOfRule {
    constructor(element) {
        super();

        this.element = element;
    }

    toSVAR() {
        return { field: this.element, includes: this.values };
    }
}

export class ArcanaRule extends AnyOfRule {
    toSVAR() {
        return { field: "arcana", includes: this.values };
    }
}

export class LearnsRule {
    constructor(skill) {
        this.skill = skill;
    }

    toSVAR() {
        return { field: this.skill, includes: [true] };
    }
}

export class RuleGroup {
    glue = $state();
    rules = $state([]);

    constructor(glue) {
        this.glue = glue;
    }

    get isEmpty() {
        return this.rules.length === 0;
    }

    switchGlue = () => (this.glue = otherGlue[this.glue]);

    add(rule) {
        this.rules.push(rule);

        return rule;
    }

    remove(rule) {
        this.rules = this.rules.filter((r) => r !== rule);
    }

    toSVAR() {
        const filled = this.rules.filter((rule) => !rule.isEmpty);

        return { glue: this.glue, rules: filled.map((rule) => rule.toSVAR()) };
    }
}

export class PersonaSearch extends RuleGroup {
    editedGroup = $state(this);

    #isFound = $derived(createFilter(this.toSVAR()));

    constructor() {
        super(GLUE.and);
    }

    get canClear() {
        return !this.isEmpty;
    }

    get groups() {
        return this.rules.filter((rule) => rule instanceof RuleGroup);
    }

    matches = (persona) => this.#isFound(describe(persona));

    clear = () => {
        this.glue = GLUE.and;
        this.rules = [];
        this.editedGroup = this;
    };

    edit(group) {
        this.editedGroup = group;
        this.#dropEmptyGroups();
    }

    startGroup = () => {
        const group = new RuleGroup(otherGlue[this.glue]);

        this.add(group);
        this.edit(group);
    };

    remove(rule) {
        this.groups.forEach((group) => group.remove(rule));
        super.remove(rule);

        this.#dropEmptyGroups();
    }

    #dropEmptyGroups() {
        const isInUse = (rule) => !rule.isEmpty || rule === this.editedGroup;

        this.rules = this.rules.filter(isInUse);
    }
}
