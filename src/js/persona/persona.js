import { z } from "zod";
import jsyaml from "js-yaml";

import { Arcana } from "@js/arcana/arcana.js";
import { AFFINITY, ELEMENT, ORIGIN } from "@constants";

const Element = z.enum(ELEMENT);
const Affinity = z.enum(Object.values(AFFINITY)).exclude([AFFINITY.NORMAL]);

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string(),

  origin: z.enum(ORIGIN).optional(),
  dlc: z.string().optional(),

  affinities: z.partialRecord(Element, Affinity),
});

export class Persona {
  static #PERSONAS = [];

  #affinities;

  constructor({ name, level, arcana, origin, dlc, affinities }) {
    this.name = name;
    this.level = level;
    this.arcana = new Arcana(arcana);

    this.isSpecial = origin === ORIGIN.SPECIAL;
    this.isDLC = dlc !== undefined;

    this.#affinities = affinities;
  }

  static get all() {
    return Persona.#PERSONAS;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  static loadYAML(yaml) {
    Persona.#PERSONAS = jsyaml.load(yaml).map(Persona.fromYAML);
  }

  affinityTo(element) {
    return this.#affinities[element] ?? AFFINITY.NORMAL;
  }
}
