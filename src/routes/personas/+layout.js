import jsyaml from "js-yaml";
import personasYaml from "@data/personas.yaml?raw";

import { Persona } from "@js/persona/persona.js";

export function load() {
  const personas = jsyaml.load(personasYaml).map(Persona.fromYAML);

  return { personas };
}
