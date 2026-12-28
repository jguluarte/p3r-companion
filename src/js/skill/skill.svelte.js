import jsyaml from "js-yaml";
import { SvelteMap } from "svelte/reactivity";
import skillsYaml from "@data/skills.yaml?raw";

import { Skill } from "@js/skill/skill.js";

export async function loadSkillsFromYAML() {
    const entries = Object.entries(jsyaml.load(skillsYaml));

    return new SvelteMap(
        entries.map(([name, yaml]) => [name, Skill.fromYAML(name, yaml)]),
    );
}
