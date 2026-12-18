import { z } from "zod";

import { Arcana } from "@js/arcana/arcana.js";
import { AFFINITY, ELEMENT, FUSION } from "@constants";

const elementNames = Object.values(ELEMENT).map((element) => element.name);
const affinityNames = Object.values(AFFINITY).map((affinity) => affinity.name);

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string(),

  fusion: z.enum(FUSION).default(FUSION.NORMAL),
  dlc: z.string().transform(Boolean).default(false),

  affinities: z.partialRecord(
    z.enum(elementNames),
    z.enum(affinityNames).transform((name) => name.toUpperCase()),
  ),
});

export class Persona {
  #affinities = new Map();

  constructor({ name, level, arcana, fusion, dlc, affinities }) {
    this.name = name;
    this.level = level;
    this.arcana = new Arcana(arcana);

    this.isDLC = dlc;
    this.fusionType = fusion;

    for (const [element, affinity] of Object.entries(affinities)) {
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
