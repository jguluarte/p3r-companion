import { z } from "zod";

import { Arcana } from "@js/arcana/arcana.js";
import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

const statNames = Object.values(STAT).map((stat) => stat.name);
const elementNames = Object.values(ELEMENT).map((element) => element.name);
const affinityNames = Object.values(AFFINITY).map((affinity) => affinity.name);

const OneTo99 = z.int().min(1).max(99);

const Schema = z.object({
    name: z.string(),
    level: OneTo99,
    arcana: z.string(),

    fusion: z.enum(FUSION).default(FUSION.NORMAL),
    dlc: z.string().transform(Boolean).default(false),

    stats: z.record(z.enum(statNames), OneTo99),
    affinities: z.partialRecord(
        z.enum(elementNames),
        z.enum(affinityNames).transform((name) => name.toUpperCase()),
    ),
});

export class Persona {
    stats = new Map();
    #affinities = new Map();

    constructor(data) {
        this.name = data.name;
        this.level = data.level;
        this.arcana = new Arcana(data.arcana);

        this.isDLC = data.dlc;
        this.fusionType = data.fusion;

        for (const stat of Object.values(STAT)) {
            this.stats.set(stat, data.stats[stat.name]);
        }

        for (const [element, affinity] of Object.entries(data.affinities)) {
            this.#affinities.set(element, AFFINITY[affinity]);
        }
    }

    static fromYAML(yaml) {
        return new Persona(Schema.parse(yaml));
    }

    get isSpecialFusion() {
        return this.fusionType === FUSION.SPECIAL;
    }

    affinityTo(element) {
        return this.#affinities.get(element.name) ?? AFFINITY.NORMAL;
    }
}
