import { Persona } from "@js/persona/persona.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

export const pixie = Persona.fromYAML(raw.pixie);
export const nekomata = Persona.fromYAML(raw.nekomata);
export const jackFrost = Persona.fromYAML(raw.jackFrost);
export const blackFrost = Persona.fromYAML(raw.blackFrost);
export const arsene = Persona.fromYAML(raw.arsene);
