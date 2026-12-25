import skillsYaml from "@data/skills.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";

import { roster } from "@js/core/roster.js";
import { loadSkills } from "@js/skill/skill.js";
import { Persona } from "@js/persona/persona.js";

export function init() {
    loadSkills(skillsYaml);
    roster.load(Persona.everyFromYAML(personasYaml));
}
