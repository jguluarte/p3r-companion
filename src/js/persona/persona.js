import { Skill } from "@js/skill/skill.js";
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

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat]);
        }

        for (const [element, affinity] of Object.entries(data.defenses)) {
            this.defenses[element] = AFFINITY[affinity];
        }

        this.moves = data.skills.map((move) => new Move(this, move));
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
}

class Move {
    #persona;

    constructor(persona, data) {
        this.#persona = persona;

        this.skill = new Skill(data.skill);
        this.level = data.level;
    }

    get isInnate() {
        return this.level === this.#persona.level;
    }
}
