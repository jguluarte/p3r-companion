import { Arcana } from "@js/arcana/arcana.js";

export class SocialBond {
    static MAX_RANK = 10;

    constructor(arcana, activities) {
        this.arcana = arcana;
        this.character = arcana.socialBond.character;

        this.rankUps = activities.filter(this.#isRaisedBy);
    }

    static every(activities) {
        const withBond = Arcana.every().filter((arcana) => arcana.socialBond);

        return withBond.map((arcana) => new SocialBond(arcana, activities));
    }

    #isRaisedBy = (activity) => {
        return activity.arcana === this.arcana.name && activity.hasRankUp;
    };
}
