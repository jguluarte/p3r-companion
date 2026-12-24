import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";
import { loadSkills } from "@js/skill/skill.js";

export function init() {
    Arcana.loadYAML(arcanaYaml);
    loadSkills(skillsYaml);
}
