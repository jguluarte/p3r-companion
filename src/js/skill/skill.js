import { slugify } from "@js/utils.js";
import * as schema from "@js/skill/schema.js";

export class Skill {
    constructor({ name, type, cost, description, prerequisite }) {
        this.name = name;
        this.type = type;
        this.cost = cost;
        this.description = description;
        this.prerequisites = prerequisite;
    }

    static fromYAML(name, yaml) {
        return new Skill({ name, ...schema.Skill.parse(yaml) });
    }

    get slug() {
        return slugify(this.name);
    }
}
