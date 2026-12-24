import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";
import dlcPacksYaml from "@data/dlc_packs.yaml?raw";

import { roster } from "@js/core/roster.js";
import { Arcana } from "@js/arcana/arcana.js";
import { loadDLCPacks } from "@js/dlc/pack.js";
import { loadSkills } from "@js/skill/skill.js";
import { Persona } from "@js/persona/persona.js";

export function init() {
    Arcana.loadYAML(arcanaYaml);
    loadSkills(skillsYaml);
    loadDLCPacks(dlcPacksYaml);
    roster.load(Persona.everyFromYAML(personasYaml));
}
