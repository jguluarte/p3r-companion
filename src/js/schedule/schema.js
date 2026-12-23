import { z } from "zod";

import {
    SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY, STAT, ARCANA
} from "@constants";

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
    return new Date(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
    );
}


// *****************************
// Fields

const listify = (t) => z.union([
    t.transform((v) => [v]),
    z.array(t)
]);

function enumOf(...lists) {
    return z.enum( Object.assign({}, ...lists) );
}

const LocationSchema = listify( z.string() );
const RankSchema = z.union([ z.string(), z.int() ]);

const autoLit    = (v) => z.literal(v).default(v);
const StringList = listify( z.string() );


export const Activity = z.strictObject({
    type: z.string(),
    text: z.string(),
    story: z.boolean().default(false),
    answers: z.array(z.any()),
    location: z.string(),
    sub_location: z.string(),

    get activities() {
        return z.array(ActivityTypes);
    }

}).partial().refine(({ location, sub_location }) => !sub_location || location);

const SocialStat = Activity.safeExtend({
    type: autoLit("stat"),
    stat: listify( z.enum(SOCIAL_STAT) ),
    rank: RankSchema.optional(),
}).refine(({ stat, rank }) => !rank || stat?.length === 1);

const Arcana = Activity.safeExtend({
    type: autoLit("social"),
    arcana: z.enum(ARCANA),
    rank: RankSchema.optional(),
});

const Persona = Activity.safeExtend({
    type: autoLit("persona"),
    personas: StringList.optional(),
    fusions: StringList.optional(),
}).refine(
    ({ personas, fusions }) => personas || fusions,
    {error: "need personas or fusions"},
);

// prettier-ignore
export const ActivityTypes = z.union([
    Arcana,
    Persona,
    SocialStat,

    // the default
    Activity,
]);


// prettier-ignore
export const Day = z.strictObject({
    date: z.date().transform(localDay),
    ...Object.fromEntries(
        Object.keys(TIME_OF_DAY).map(
            (t) => [t, z.array(ActivityTypes).optional()]
        )
    ),
});

// const ScheduleSchema = z.strictObject({
//     date: z.date().transform(localDay),
//     time: z.enum(TIME_OF_DAY),
//     location: LocationSchema.default([]),
//     forced: z.boolean().default(false),
//     text: z.string(),
// });

// // prettier-ignore
// export const ActivitySchema = ScheduleSchema.extend({
//     type: z.enum(SCHEDULE_TYPE).optional(),
//     stat: z.enum(SOCIAL_STAT).optional(),
//     rank: z.int().min(1).optional(),

// }).refine(({ type, stat }) => type !== SCHEDULE_TYPE.stat || stat, {
//     error: "A stat entry names its stat",
// });

// const AnswerSchema = z.union([z.int().min(1), z.literal("Any")]);

// export const SocialLinkEventSchema = ScheduleSchema.extend({
//     type: z.literal(SCHEDULE_TYPE.social),
//     arcana: z.string(),
//     rank: z.int().min(1).max(10).optional(),
//     answers: z.array(AnswerSchema).default([]),
// });
