import * as schema from "@js/arcana/schema.js";

export class Arcana {
    constructor({ name, character, reward_item }) {
        this.name = name;
        this.character = character;
        this.rewardItem = reward_item;
    }

    static fromYAML(yaml) {
        return new Arcana(schema.Arcana.parse(yaml));
    }
}
