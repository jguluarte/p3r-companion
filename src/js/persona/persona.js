import { Arcana } from "@js/arcana/arcana.js";
import { Schema } from "@js/persona/schema.js";
import { skillNamed } from "@js/skill/skill.js";
import { AFFINITY, FUSION, STAT } from "@constants";

export class Persona {
    stats = new Map();
    defenses = {};

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = new Arcana(data.arcana);

        this.isDLC = data.dlc;
        this.recipe = data.recipe;

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat]);
        }

        for (const [element, affinity] of Object.entries(data.defenses)) {
            this.defenses[element] = AFFINITY[affinity];
        }

        this.moveset = new Moveset(data.moveset);
    }

    static fromYAML(yaml) {
        return new Persona(Schema.parse(yaml));
    }

    get fusionType() {
        return this.recipe ? FUSION.special : FUSION.normal;
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.special;
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }
}

class Moveset {
    levels = new Map();

    constructor({ innate, ...levels }) {
        this.innate = innate.map(skillNamed);

        for (const [level, names] of Object.entries(levels)) {
            this.levels.set(Number(level), names.map(skillNamed));
        }
    }
}
