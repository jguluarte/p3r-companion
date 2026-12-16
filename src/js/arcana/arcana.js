import { z } from "zod";
import jsyaml from "js-yaml";

import arcanaYaml from "@data/arcana.yaml?raw";

const Schema = z.object({
  name: z.string(),
  color: z.string(),
});

export class Arcana {
  constructor({ name, color }) {
    this.name = name;
    this.color = color;
  }

  static fromYAML(yaml) {
    return new Arcana(Schema.parse(yaml));
  }
}

export class UnknownArcana extends Error {
  constructor(name) {
    super(`No Arcana is named ${name}`);
  }
}

export const ALL_ARCANA = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);

export function arcanaNamed(name) {
  const found = ALL_ARCANA.find((arcana) => arcana.name === name);

  if (!found) throw new UnknownArcana(name);

  return found;
}
