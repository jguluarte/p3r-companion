import { Filter } from "@js/filter.js";
import { AFFINITY, ARCANA, RESISTIBLE_ELEMENT } from "@constants";

const AFFINITY_WORDS = {
    [AFFINITY.weak]: "Weak to",
    [AFFINITY.resist]: "Resists",
    [AFFINITY.null]: "Nulls",
    [AFFINITY.repel]: "Repels",
    [AFFINITY.drain]: "Drains",
};

export class LearnsFilter extends Filter {
    constructor(skill) {
        super(`Learns ${skill.name}`);

        this.skill = skill.name;
        this.type = skill.type;
    }

    matches = (persona) => persona.levelFor(this.skill) !== undefined;
}

export class AffinityFilter extends Filter {
    constructor(element, affinity) {
        const words = AFFINITY_WORDS[affinity];

        super(`${words} ${element}`, `affinity to ${element}`);

        this.element = element;
        this.affinity = affinity;
    }

    matches = (persona) => persona.affinityTo(this.element) === this.affinity;
}

export class ArcanaFilter extends Filter {
    constructor(arcana) {
        super(`${arcana} Arcana`, "arcana");

        this.arcana = arcana;
    }

    matches = (persona) => persona.arcana === this.arcana;
}

export class Unavailable extends Filter {
    constructor() {
        super("Unavailable too");
    }

    matches = () => true;
}

function affinityFilters(element) {
    const affinities = Object.keys(AFFINITY_WORDS);

    return affinities.map((affinity) => new AffinityFilter(element, affinity));
}

export function personaFilters(skills) {
    const elements = Object.values(RESISTIBLE_ELEMENT);
    const arcana = Object.values(ARCANA);

    return [
        ...elements.flatMap(affinityFilters),
        ...arcana.map((name) => new ArcanaFilter(name)),
        ...skills.map((skill) => new LearnsFilter(skill)),
    ];
}
