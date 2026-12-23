import jsyaml from "js-yaml";

import { Schema } from "@js/arcana/schema.js";

// FIXME: If we need Arcana objects for some other reason...we can make
//        another place where we can map to the shared instances

export class Arcana {
    static #loaded = false;
    static #ARCANA = new Map();

    constructor(name) {
        const arcana = Arcana.#ARCANA.get(name);
        if (arcana) return arcana;

        if (Arcana.#loaded) throw new UnknownArcana(name);

        this.name = name;
        Arcana.#ARCANA.set(name, this);
    }

    static loadYAML(yaml) {
        jsyaml.load(yaml).forEach(Arcana.fromYAML);

        Arcana.#loaded = true;
    }

    static fromYAML(yaml) {
        return new Arcana(Schema.parse(yaml).name);
    }
}

export class UnknownArcana extends Error {
    constructor(name) {
        super(`No Arcana is named ${name}`);
    }
}
