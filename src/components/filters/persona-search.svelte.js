import { createFilter } from "@svar-ui/filter-store";

import { RESISTIBLE_ELEMENT } from "@constants";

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

    #isFound = $derived(createFilter(this));

    constructor({ glue = "and", rules = [] } = {}) {
        this.glue = glue;
        this.rules = rules;
    }

    get isEmpty() {
        return this.rules.length === 0;
    }

    remove(rule) {
        const groups = this.rules.filter((r) => r instanceof PersonaSearch);
        groups.forEach((group) => group.remove(rule));

        this.rules = this.rules.filter((r) => r !== rule && !r.isEmpty);
    }

    matches = (persona) => this.#isFound(describe(persona));
}
