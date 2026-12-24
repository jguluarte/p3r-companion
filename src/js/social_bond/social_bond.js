import jsyaml from "js-yaml";

import { Arcana } from "@js/arcana/arcana.js";
import { Schema, EverySocialBond } from "@js/social_bond/schema.js";

export class SocialBond {
    static MAX_RANK = 10;

    constructor(data, activities) {
        this.arcana = new Arcana(data.arcana);
        this.character = data.character;
        this.reward = data.reward;

        this.rankUps = activities.filter(this.#isRaisedBy);
    }

    static fromYAML(yaml, activities) {
        return new SocialBond(Schema.parse(yaml), activities);
    }

    static everyFromYAML(text, activities) {
        const entries = EverySocialBond.parse(jsyaml.load(text));

        return entries.map((entry) => new SocialBond(entry, activities));
    }

    #isRaisedBy = (activity) => {
        return activity.arcana === this.arcana.name && activity.hasRankUp;
    };
}
