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
