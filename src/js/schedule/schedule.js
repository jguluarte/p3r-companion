import { Arcana } from "@js/arcana/arcana.js";
import { ActivitySchema, SocialLinkEventSchema } from "@js/schedule/schema.js";

export class Schedule {
    constructor(data) {
        this.date = data.date;
        this.timeOfDay = data.time;
        this.location = data.location;

        this.isForced = data.forced;
        this.text = data.text;
    }
}

export class Activity extends Schedule {
    constructor(data) {
        super(data);

        this.rank = data.rank;
        this.stat = data.stat;
        this.type = data.type;
    }

    static fromYAML(yaml) {
        return new Activity(ActivitySchema.parse(yaml));
    }
}

export class SocialLinkEvent extends Schedule {
    constructor(data) {
        super(data);

        this.rank = data.rank;
        this.type = data.type;
        this.answers = data.answers;
        this.arcana = new Arcana(data.arcana);
    }

    static fromYAML(yaml) {
        return new SocialLinkEvent(SocialLinkEventSchema.parse(yaml));
    }
}
