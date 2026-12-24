import { everyArcana } from "@js/arcana/arcana.js";

export class SocialBond {
    static MAX_RANK = 10;

    constructor(arcana, activities) {
        this.arcana = arcana;
        this.character = arcana.character;

        this.rankUps = activities.filter(this.#isRaisedBy);
    }

    static every(activities) {
        const withBond = everyArcana().filter((arcana) => arcana.character);

        return withBond.map((arcana) => new SocialBond(arcana, activities));
    }

    #isRaisedBy = (activity) => {
        return activity.arcana === this.arcana.name && activity.hasRankUp;
    };
}
