import jsyaml from "js-yaml";
import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";

export class MajorArcana {
    #arcana;

    constructor(arcana) {
        this.#arcana = arcana;
    }

    static load() {
        return new MajorArcana(jsyaml.load(arcanaYaml).map(Arcana.fromYAML));
    }

    [Symbol.iterator]() {
        return this.#arcana.values();
    }
}
