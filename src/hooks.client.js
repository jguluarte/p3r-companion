import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";

import { Skill } from "@js/skill/skill.js";
import { Arcana } from "@js/arcana/arcana.js";

export function init() {
    Arcana.loadYAML(arcanaYaml);
    Skill.loadYAML(skillsYaml);
}
