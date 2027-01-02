import jsyaml from "js-yaml";
import skillsYaml from "@data/skills.yaml?raw";

import { Skill } from "@js/skill/skill.js";
import { SlugMap } from "@js/slug_map.svelte.js";

export async function loadSkillsFromYAML() {
    const entries = Object.entries(jsyaml.load(skillsYaml));

    return new SlugMap(
        entries.map(([name, yaml]) => Skill.fromYAML(name, yaml)),
    );
}
