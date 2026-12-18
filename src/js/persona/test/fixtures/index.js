import { Persona } from "@js/persona/persona.js";

import * as yaml from "./yaml.js";

export { yaml };

export const pixie = Persona.fromYAML(yaml.pixie);
export const nekomata = Persona.fromYAML(yaml.nekomata);
export const jackFrost = Persona.fromYAML(yaml.jackFrost);
export const blackFrost = Persona.fromYAML(yaml.blackFrost);
export const arsene = Persona.fromYAML(yaml.arsene);
