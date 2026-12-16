import { z } from "zod";

import { arcanaNamed } from "@js/arcana/arcana.js";

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string().transform(arcanaNamed),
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

export function personasOf(arcana, personas) {
  const ofArcana = personas.filter((persona) => persona.arcana === arcana);

  return ofArcana.toSorted((a, b) => a.level - b.level);
}
