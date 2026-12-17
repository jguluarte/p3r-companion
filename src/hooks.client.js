import arcanaYaml from "@data/arcana.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
import { Persona } from "@js/persona/persona.js";

export function init() {
  Arcana.loadYAML(arcanaYaml);
  Persona.loadYAML(personasYaml);
}
