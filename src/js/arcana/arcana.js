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

export const ALL_ARCANA = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
