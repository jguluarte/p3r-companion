import { createFilter } from "@svar-ui/filter-store";

import { GLUE, RESISTIBLE_ELEMENT } from "@constants";

const elements = Object.values(RESISTIBLE_ELEMENT);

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

export class PersonaSearch {
    glue = $state();
    rules = $state();

    #firstGlue;
    #isFound = $derived(createFilter(this));

    constructor({ glue = GLUE.and, rules = [] } = {}) {
        this.#firstGlue = glue;

        this.glue = glue;
        this.rules = rules;
    }

    get isEmpty() {
        return this.rules.length === 0;
    }

    get otherGlue() {
        return this.glue === GLUE.and ? GLUE.or : GLUE.and;
    }

    toggleGlue = () => (this.glue = this.otherGlue);

    add(group) {
        if (!this.rules.includes(group)) this.rules.push(group);
    }

    remove(rule) {
        const groups = this.rules.filter((r) => r instanceof PersonaSearch);
        groups.forEach((group) => group.remove(rule));

        this.rules = this.rules.filter((r) => r !== rule && !r.isEmpty);

        if (this.isEmpty) this.glue = this.#firstGlue;
    }

    matches = (persona) => this.#isFound(describe(persona));
}
