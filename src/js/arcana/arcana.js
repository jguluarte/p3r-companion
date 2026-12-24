import jsyaml from "js-yaml";

import * as schema from "@js/arcana/schema.js";

export class Arcana {
    constructor({ name, character }) {
        this.name = name;
        this.character = character;
    }

    static fromYAML(yaml) {
        return new Arcana(schema.Arcana.parse(yaml));
    }
}

const ARCANA = new Map();

export function loadArcana(yaml) {
    for (const arcana of jsyaml.load(yaml).map(Arcana.fromYAML)) {
        ARCANA.set(arcana.name, arcana);
    }
}

export function arcanaNamed(name) {
    const arcana = ARCANA.get(name);
    if (!arcana) throw new UnknownArcana(name);

    return arcana;
}

export const everyArcana = () => [...ARCANA.values()];

export class UnknownArcana extends Error {
    constructor(name) {
        super(`No Arcana is named ${name}`);
    }
}
