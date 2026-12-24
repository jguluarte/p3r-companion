import * as schema from "@js/arcana/schema.js";

export class Arcana {
    constructor({ name }) {
        this.name = name;
    }

    static fromYAML(yaml) {
        return new Arcana(schema.Arcana.parse(yaml));
    }
}
