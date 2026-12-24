import { Arcana } from "@js/arcana/arcana.js";
import { Schema } from "@js/persona/schema.js";
import { AFFINITY, FUSION, STAT } from "@constants";

export class Persona {
    stats = new Map();
    defenses = {};

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = new Arcana(data.arcana);

        this.isDLC = data.dlc;
        this.fusionType = data.fusion;

        this.skills = data.skills;

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat]);
        }

        for (const [element, affinity] of Object.entries(data.defenses)) {
            this.defenses[element] = AFFINITY[affinity];
        }
    }

    static fromYAML(yaml) {
        return new Persona(Schema.parse(yaml));
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.special;
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }

    isInnate(skill) {
        return skill.level === this.level;
    }
}
