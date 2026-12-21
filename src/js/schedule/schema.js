import { z } from "zod";

import {
    SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY,
    TIME_OF_DAY_KEYS, STATS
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
const LocationSchema = z.union([
    z.string().transform((place) => [place]),
    z.array(z.string()),
]).default([]);

function enumOf(...lists) {
    return z.enum( lists.flatMap(l => Object.keys(l)) );
}


// prettier-ignore
export const ActivitySchema = z.strictObject({
    text: z.string(),
    type: z.enum(STATS),
    location: LocationSchema,
});


// prettier-ignore
export const DaySchema = z.strictObject({
    date: z.date(),
    ...Object.fromEntries(
        TIME_OF_DAY_KEYS.map( (t) => [t, z.array(ActivitySchema)] )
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
