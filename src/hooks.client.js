import personasYaml from "@data/personas.yaml?raw";
import dlcPacksYaml from "@data/dlc_packs.yaml?raw";

import { roster } from "@js/core/roster.js";
import { loadDLCPacks } from "@js/dlc/pack.js";
import { Persona } from "@js/persona/persona.js";

export function init() {
    loadDLCPacks(dlcPacksYaml);
    roster.load(Persona.everyFromYAML(personasYaml));
}
