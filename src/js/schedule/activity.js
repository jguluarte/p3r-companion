import { SCHEDULE_TYPE } from "@constants";
import { Arcana } from "@js/arcana/arcana.js";

export class Activity {
    constructor(data) {
        Object.assign(this, data);

        this.activities = (data.activities ?? []).map(Activity.load);
    }

    static load(data) {
        const ActivityClass = ACTIVITY_CLASS[data.type] ?? Activity;

        return new ActivityClass(data);
    }
}

export class SocialLinkEvent extends Activity {
    constructor(data) {
        super(data);

        this.arcana = new Arcana(data.arcana);
    }
}

const ACTIVITY_CLASS = {
    [SCHEDULE_TYPE.social]: SocialLinkEvent,
};
