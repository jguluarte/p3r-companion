import jsyaml from "js-yaml";

import { roster } from "@js/core/roster.js";
import { Arcana } from "@js/arcana/arcana.js";
import { skillNamed } from "@js/skill/skill.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import { AFFINITY, FUSION, STAT } from "@constants";
import { Schema, EveryPersona } from "@js/persona/schema.js";

export class Persona {
    stats = new Map();
    defenses = {};

    #recipeNames;
    #recipe;

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = new Arcana(data.arcana);

        this.dlcPack = data.dlc ? dlcPackWithId(data.dlc) : null;
        this.unlock = data.unlock ?? null;
        this.#recipeNames = data.recipe;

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

    static everyFromYAML(text) {
        const entries = EveryPersona.parse(jsyaml.load(text));

        return entries.map((entry) => new Persona(entry));
    }

    get recipe() {
        this.#recipe ??= this.#recipeNames?.map((name) => roster.persona(name));

        return this.#recipe;
    }

    get fusionType() {
        return this.#recipeNames ? FUSION.special : FUSION.normal;
    }

    get isDLC() {
        return this.dlcPack !== null;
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
