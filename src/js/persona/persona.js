import { z } from "zod";
import jsyaml from "js-yaml";

import personasYaml from "@data/personas.yaml?raw";

import { arcanaNamed } from "@js/arcana/arcana.js";

export const ELEMENTS = [
  "slash",
  "strike",
  "pierce",
  "fire",
  "ice",
  "elec",
  "wind",
  "light",
  "dark",
  "almighty",
];

const AFFINITIES = ["weak", "resist", "null", "repel", "drain"];

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string().transform(arcanaNamed),

  origin: z.enum(["normal", "special", "locked"]).optional(),
  dlc: z.string().optional(),

  affinities: z.partialRecord(z.enum(ELEMENTS), z.enum(AFFINITIES)),
});

export class Persona {
  #affinities;

  constructor({ name, level, arcana, origin, dlc, affinities }) {
    this.name = name;
    this.level = level;
    this.arcana = arcana;

    this.isSpecial = origin === "special";
    this.isDLC = dlc !== undefined;

    this.#affinities = affinities;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  affinityTo(element) {
    return this.#affinities[element] ?? "normal";
  }
}

export const ALL_PERSONAS = jsyaml.load(personasYaml).map(Persona.fromYAML);
