import * as schema from "@js/skill/schema.js";

export class Skill {
    constructor({ name, type, cost, description }) {
        this.name = name;
        this.type = type;
        this.cost = cost;
        this.description = description;
    }

    static fromYAML(name, yaml) {
        return new Skill({ name, ...schema.Skill.parse(yaml) });
    }
}
