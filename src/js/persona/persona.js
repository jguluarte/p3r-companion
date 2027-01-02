import jsyaml from "js-yaml";

import { AFFINITY, FUSION, STAT } from "@constants";
import * as schema from "@js/persona/schema.js";

export class Persona {
    stats = new Map();
    defenses = {};

    #moves;

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = data.arcana;

        this.prerequisites = data.prerequisite;
        this.recipe = data.recipe;
        this.heartItem = data.heart_item;

        if (!this.isDLC) {
            this.prerequisites = { ...this.prerequisites, level: this.level };
        }

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat]);
        }

        for (const [element, affinity] of Object.entries(data.defenses)) {
            this.defenses[element] = AFFINITY[affinity];
        }

        this.#moves = this.#parseMoves(data.moveset);
    }

    #parseMoves({ innate, ...levels }) {
        const innateMoves = innate.map((name) => {
            return { name, level: this.level, isInnate: true };
        });

        const laterMoves = Object.entries(levels).flatMap(([level, names]) => {
            return names.map((name) => {
                return { name, level: Number(level), isInnate: false };
            });
        });

        return [...innateMoves, ...laterMoves];
    }

    static fromYAML(yaml) {
        return new Persona(schema.Persona.parse(yaml));
    }

    static everyFromYAML(text) {
        const entries = schema.EveryPersona.parse(jsyaml.load(text));

        return entries.map((entry) => new Persona(entry));
    }

    get fusionType() {
        return this.recipe ? FUSION.special : FUSION.normal;
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.special;
    }

    get isDLC() {
        return "dlc" in this.prerequisites;
    }

    get moveset() {
        return this.#moves.map((move) => {
            return { ...move, isUnlearned: move.level > this.level };
        });
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }

    levelFor(skill) {
        return this.moveset.find(({ name }) => name === skill)?.level;
    }
}
