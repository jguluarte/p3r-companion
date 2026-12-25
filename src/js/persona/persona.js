import jsyaml from "js-yaml";

import { roster } from "@js/core/roster.js";
import { AFFINITY, FUSION, STAT } from "@constants";
import * as schema from "@js/persona/schema.js";
import { DLCPrerequisite, prerequisiteFrom } from "@js/persona/prerequisite.js";

export class Persona {
    stats = new Map();
    defenses = {};

    #recipeNames;
    #recipe;

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = data.arcana;

        this.prerequisites = data.prerequisite.map(prerequisiteFrom);
        this.#recipeNames = data.recipe;
        this.heartItem = data.heart_item;

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat]);
        }

        for (const [element, affinity] of Object.entries(data.defenses)) {
            this.defenses[element] = AFFINITY[affinity];
        }

        this.moveset = new Moveset(data.moveset);
    }

    static fromYAML(yaml) {
        return new Persona(schema.Persona.parse(yaml));
    }

    static everyFromYAML(text) {
        const entries = schema.EveryPersona.parse(jsyaml.load(text));

        return entries.map((entry) => new Persona(entry));
    }

    get recipe() {
        this.#recipe ??= this.#recipeNames?.map((name) => roster.persona(name));

        return this.#recipe;
    }

    get fusionType() {
        return this.#recipeNames ? FUSION.special : FUSION.normal;
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.special;
    }

    get isDLC() {
        return this.prerequisites.some(
            (prerequisite) => prerequisite instanceof DLCPrerequisite,
        );
    }

    isAvailable({ ownedDLC, bondRanks }) {
        return this.prerequisites.every((prerequisite) =>
            prerequisite.isMet({ ownedDLC, bondRanks }),
        );
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }
}

class Moveset {
    levels = new Map();

    constructor({ innate, ...levels }) {
        this.innate = innate;

        for (const [level, names] of Object.entries(levels)) {
            this.levels.set(Number(level), names);
        }
    }
}
