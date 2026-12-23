import { z } from "zod";

import {
    SOCIAL_STAT, TIME_OF_DAY, ARCANA, ACTIVITY_TYPES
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

const auto    = (v) => z.literal(v).default(v);
const StringList = listify( z.string() );

const RankSchema = z.union([ z.string(), z.int() ]);


export const Activity = z.strictObject({
    id: z.string(),
    type: z.string(),
    text: z.string(),
    story: z.boolean().default(false),
    location: z.string(),
    sub_location: z.string(),

    get activities() {
        return z.array(ActivityTypes);
    }
}).partial();

export const Stat = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.STAT),
    stat: listify( z.enum(SOCIAL_STAT) ),
    rank: RankSchema.optional(),
}).refine(({ stat, rank }) => !rank || stat?.length === 1);

export const Arcana = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.SOCIAL),
    arcana: z.enum(ARCANA),
    rank: RankSchema.optional(),
});

export const Persona = z.strictObject({
    id: z.string().optional(),
    type: auto(ACTIVITY_TYPES.PERSONA),
    personas: StringList.optional(),
    fusions: StringList.optional(),
}).refine(
    ({ personas, fusions }) => personas || fusions,
    {error: "need personas or fusions"},
);

export const Answers = z.strictObject({
    type: auto(ACTIVITY_TYPES.ANSWERS),
    text: auto("Answers"),
    answers: z.array(z.any()),
});

export const Steps = z.strictObject({
    type: auto(ACTIVITY_TYPES.STEPS),
    text: z.string().optional(),
    steps: z.array(z.any()),
});

// prettier-ignore
const _activityUnion = z.union([
    Arcana, Persona, Stat, Answers, Steps,

    // the default goes last
    Activity,
]);

// prettier-ignore
export const ActivityTypes = _activityUnion.refine(
    ({ location, sub_location }) => !sub_location || location
).refine(
    ({ type, stat }) => type !== ACTIVITY_TYPES.STAT || stat,
    {error: "a stat line needs its stat"},
).refine(
    ({ type, personas, fusions }) => (
        type !== ACTIVITY_TYPES.PERSONA || personas || fusions
    ),
    {error: "a Persona line needs its Personas"},
).refine(
    ({ type, id }) => (
        id || type === ACTIVITY_TYPES.ANSWERS || type === ACTIVITY_TYPES.STEPS
    ),
    {error: "a line that's checked off needs its id"},
);


// prettier-ignore
export const Day = z.strictObject({
    date: z.date().transform(localDay),
    ...Object.fromEntries(
        Object.keys(TIME_OF_DAY).map(
            (t) => [t, z.array(ActivityTypes).optional()]
        )
    ),
});


const activitiesIn = (activities = []) => activities.flatMap(
    (activity) => [activity, ...activitiesIn(activity.activities)]
);

const idsOn = (day) => Object.keys(TIME_OF_DAY).flatMap(
    (time) => activitiesIn(day[time]).map(({ id }) => id)
);

function repeatedId(days) {
    const ids = days.flatMap(idsOn).filter(Boolean);

    return ids.find((id, index) => ids.indexOf(id) !== index);
}

// prettier-ignore
export const Timeline = z.array(Day).refine(
    (days) => !repeatedId(days),
    {error: ({ input }) => `two lines have the id ${repeatedId(input)}`},
);
