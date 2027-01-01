import jsyaml from "js-yaml";

import { AFFINITY, FUSION, STAT } from "@constants";
import * as schema from "@js/persona/schema.js";

export class Persona {
    stats = new Map();
    defenses = {};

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

        this.moveset = new Moveset(data.moveset);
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

    get moves() {
        const { innate, levels } = this.moveset;

        return [innate, ...levels.values()].flat();
    }

    movesLearnedBetween(start, end) {
        const isBetween = ([level]) => start < level && level <= end;
        const passed = [...this.moveset.levels].filter(isBetween);

        return passed.flatMap(([, moves]) => moves);
    }

    sortMoves(moves) {
        const own = this.moves.filter((move) => moves.includes(move));
        const others = moves.filter((move) => !this.moves.includes(move));

        return [...own, ...others];
    }

    affinityTo(element) {
        return this.defenses[element] ?? AFFINITY.normal;
    }

    levelFor(skill) {
        if (this.moveset.innate.includes(skill)) return this.level;

        for (const [level, skills] of this.moveset.levels) {
            if (skills.includes(skill)) return level;
        }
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
