import jsyaml from "js-yaml";
import skillsYaml from "@data/skills.yaml?raw";

import { Skill } from "@js/skill/skill.js";
import { MapByName } from "@js/map_by_name.svelte.js";

export async function loadSkillsFromYAML() {
    const entries = Object.entries(jsyaml.load(skillsYaml));

    return new MapByName(
        entries.map(([name, yaml]) => Skill.fromYAML(name, yaml)),
    );
}
