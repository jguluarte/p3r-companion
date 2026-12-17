import { z } from "zod";
import jsyaml from "js-yaml";

import { Arcana } from "@js/arcana/arcana.js";
import { AFFINITY, ELEMENT, ORIGIN, TAG } from "@constants";

const names = (constants) => Object.values(constants).map(({ name }) => name);

const affinityNamed = (name) =>
  Object.values(AFFINITY).find((affinity) => affinity.name === name);

const Element = z.enum(names(ELEMENT));
const Affinity = z
  .enum(names(AFFINITY))
  .exclude([AFFINITY.NORMAL.name])
  .transform(affinityNamed);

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

    this.tags = [];
    if (dlc) this.tags.push(TAG.DLC);
    if (origin === ORIGIN.SPECIAL) this.tags.push(TAG.SPECIAL);

    this.#affinities = affinities;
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

  hasTags() {
    return this.tags.length > 0;
  }

  affinityTo(element) {
    return this.#affinities[element.name] ?? AFFINITY.NORMAL;
  }
}
