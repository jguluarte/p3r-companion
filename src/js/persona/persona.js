import { z } from "zod";
import jsyaml from "js-yaml";

import personasYaml from "@data/personas.yaml?raw";
import { ALL_ARCANA } from "@js/arcana/arcana.js";

const arcanaNames = ALL_ARCANA.map((arcana) => arcana.name);

function findArcana(name) {
  return ALL_ARCANA.find((arcana) => arcana.name === name);
}

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.enum(arcanaNames).transform(findArcana),
});

export class Persona {
  constructor({ name, level, arcana }) {
    this.name = name;
    this.level = level;
    this.arcana = arcana;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }
}

export const ALL_PERSONAS = jsyaml.load(personasYaml).map(Persona.fromYAML);

export function personasOf(arcana) {
  const personas = ALL_PERSONAS.filter((persona) => persona.arcana === arcana);

  return personas.toSorted((a, b) => a.level - b.level);
}
