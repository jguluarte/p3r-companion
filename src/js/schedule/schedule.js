import { z } from "zod";

import { Arcana } from "@js/arcana/arcana.js";
import { SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
    return new Date(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
    );
}

const LocationSchema = z.union([
    z.string().transform((place) => [place]),
    z.array(z.string()),
]);

const ScheduleSchema = z.strictObject({
    date: z.date().transform(localDay),
    time: z.enum(TIME_OF_DAY),
    location: LocationSchema.default([]),
    forced: z.boolean().default(false),
    text: z.string(),
});

export class Schedule {
    constructor(data) {
        this.date = data.date;
        this.timeOfDay = data.time;
        this.location = data.location;

        this.isForced = data.forced;
        this.text = data.text;
    }
}

// prettier-ignore
const ActivitySchema = ScheduleSchema.extend({
    type: z.enum(SCHEDULE_TYPE).optional(),
    stat: z.enum(SOCIAL_STAT).optional(),
    rank: z.int().min(1).optional(),

}).refine(({ type, stat }) => type !== SCHEDULE_TYPE.stat || stat, {
    error: "A stat entry names its stat",
});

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

const AnswerSchema = z.union([z.int().min(1), z.literal("Any")]);

const SocialLinkEventSchema = ScheduleSchema.extend({
    type: z.literal(SCHEDULE_TYPE.social),
    arcana: z.string(),
    rank: z.int().min(1).max(10).optional(),
    answers: z.array(AnswerSchema).default([]),
});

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
