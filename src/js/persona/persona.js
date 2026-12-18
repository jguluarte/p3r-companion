import { z } from "zod";
import jsyaml from "js-yaml";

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

  affinities: z.partialRecord(z.enum(elementNames), z.enum(affinityNames)),
});

export class Persona {
  static #PERSONAS = [];

  #affinities = new Map();

  constructor({ name, level, arcana, fusion, dlc, affinities }) {
    this.name = name;
    this.level = level;
    this.arcana = new Arcana(arcana);

    this.fusionType = fusion;
    this.isDLC = dlc;

    for (const [element, affinity] of Object.entries(affinities)) {
      this.#affinities.set(element, AFFINITY[affinity.toUpperCase()]);
    }
  }

  static get all() {
    return Persona.#PERSONAS;
  }

  static loadYAML(yaml) {
    Persona.#PERSONAS = jsyaml.load(yaml).map(Persona.fromYAML);
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  affinityTo(element) {
    return this.#affinities.get(element.name) ?? AFFINITY.NORMAL;
  }
}
