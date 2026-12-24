import jsyaml from "js-yaml";

import { Arcana } from "@js/arcana/arcana.js";
import * as schema from "@js/social_bond/schema.js";

export class SocialBond {
    static MAX_RANK = 10;

    constructor(data, activities) {
        this.arcana = new Arcana(data.arcana);
        this.character = data.character;

        this.rankUps = activities.filter(this.#isRaisedBy);
    }

    static fromYAML(yaml, activities) {
        return new SocialBond(schema.SocialBond.parse(yaml), activities);
    }

    static everyFromYAML(text, activities) {
        return jsyaml
            .load(text)
            .map((entry) => SocialBond.fromYAML(entry, activities));
    }

    #isRaisedBy = (activity) => {
        return activity.arcana === this.arcana.name && activity.hasRankUp;
    };
}
