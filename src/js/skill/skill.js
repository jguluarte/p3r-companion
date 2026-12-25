import jsyaml from "js-yaml";

import * as schema from "@js/skill/schema.js";

export class Skill {
    constructor(name, data) {
        this.name = name;
        this.type = data.type;
        this.cost = data.cost;
        this.description = data.description;
        this.unsure = data.unsure;
    }

    static fromYAML(name, yaml) {
        return new Skill(name, schema.Skill.parse(yaml));
    }
}

const SKILLS = new Map();

export function loadSkills(yaml) {
    for (const [name, skill] of Object.entries(jsyaml.load(yaml))) {
        SKILLS.set(name, Skill.fromYAML(name, skill));
    }
}

export function skillNamed(name) {
    const skill = SKILLS.get(name);
    if (!skill) throw new UnknownSkill(name);

    return skill;
}

export class UnknownSkill extends Error {
    constructor(name) {
        super(`No skill is named ${name}`);
    }
}
