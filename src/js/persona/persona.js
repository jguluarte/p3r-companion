import { Arcana } from "@js/arcana/arcana.js";
import { Schema } from "@js/persona/schema.js";
import { AFFINITY, FUSION, STAT } from "@constants";

export class Persona {
    #game;

    stats = new Map();
    defenses = {};

    constructor(data, game) {
        this.#game = game;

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
    }

    static fromYAML(yaml, game) {
        return new Persona(Schema.parse(yaml), game);
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.special;
    }

    get isRegistered() {
        return this.#game.isRegistered(this);
    }

    set isRegistered(isRegistered) {
        if (isRegistered) return this.#game.register(this);

        this.#game.unregister(this);
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }
}
