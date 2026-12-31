import { Filter } from "@js/filter.js";
import { RESOURCE, SKILL_TYPE } from "@constants";

const COST_WORDS = {
    [RESOURCE.sp]: "Costs SP",
    [RESOURCE.hp]: "Costs HP",
    [RESOURCE.theurgy]: "Costs Theurgy",
};

export class TypeFilter extends Filter {
    constructor(type) {
        super(type, "type");

        this.type = type;
    }

    matches = (skill) => skill.type === this.type;
}

export class CostFilter extends Filter {
    constructor(resource) {
        super(COST_WORDS[resource], "cost");

        this.resource = resource;
    }

    matches = (skill) => skill.cost?.resource === this.resource;
}

export function skillFilters() {
    const types = Object.values(SKILL_TYPE);
    const resources = Object.values(RESOURCE);

    return [
        ...types.map((type) => new TypeFilter(type)),
        ...resources.map((resource) => new CostFilter(resource)),
    ];
}
