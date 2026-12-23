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

export const Compendium = z.strictObject({
    type: auto(ACTIVITY_TYPES.PERSONA),
    text: auto("Personas"),
    personas: StringList,
});

export const Fusion = z.strictObject({
    type: auto(ACTIVITY_TYPES.FUSION),
    text: auto("Personas to Fuse"),
    fusions: StringList,
});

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
    Arcana, Compendium, Fusion, Stat, Answers, Steps,

    // the default goes last
    Activity,
]);

// prettier-ignore
export const ActivityTypes = _activityUnion.refine(
    ({ location, sub_location }) => !sub_location || location
).refine(
    ({ type, stat }) => type !== ACTIVITY_TYPES.STAT || stat,
    {error: "a stat line needs its stat"},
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
