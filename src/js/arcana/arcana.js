import { z } from "zod";
import jsyaml from "js-yaml";

const Schema = z.object({
    name: z.string(),
});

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
