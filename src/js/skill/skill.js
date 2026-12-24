import jsyaml from "js-yaml";

import { Schema } from "@js/skill/schema.js";

export class Skill {
    static #loaded = false;
    static #SKILLS = new Map();

    constructor(name, data) {
        const skill = Skill.#SKILLS.get(name);
        if (skill) return skill;

        if (Skill.#loaded) throw new UnknownSkill(name);

        this.name = name;
        this.type = data.type;
        this.cost = data.cost;
        this.description = data.description;
        this.unsure = data.unsure;

        Skill.#SKILLS.set(name, this);
    }

    static loadYAML(yaml) {
        for (const [name, skill] of Object.entries(jsyaml.load(yaml))) {
            Skill.fromYAML(name, skill);
        }

        Skill.#loaded = true;
    }

    static fromYAML(name, yaml) {
        return new Skill(name, Schema.parse(yaml));
    }
}

export class UnknownSkill extends Error {
    constructor(name) {
        super(`No skill is named ${name}`);
    }
}
