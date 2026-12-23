import { z } from "zod";

import {
    SOCIAL_STAT, TIME_OF_DAY, ARCANA, ACTIVITY_TYPES
} from "@constants";
import * as model from "./activity.js";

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

const JOBS = Object.keys(model.Job.STATS);
const MEMBER_TYPES = [...Object.values(ACTIVITY_TYPES), ...JOBS];


export const Activity = z.strictObject({
    type: z.string().refine(
        (type) => !MEMBER_TYPES.includes(type),
        {error: "a typed line needs its type's fields"},
    ),
    text: z.string(),
    story: z.boolean().default(false),
    location: z.string(),
    sub_location: z.string(),
    answers: z.array(z.any()),

    get activities() {
        return z.array(ActivityTypes);
    }
}).partial();

export const Stat = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.STAT),
    stat: listify( z.enum(SOCIAL_STAT) ),
    rank: RankSchema.optional(),
}).refine(({ stat, rank }) => !rank || stat?.length === 1);

export const Job = Activity.safeExtend({
    type: z.enum(JOBS),
    text: auto("Part-time job"),
});

export const Arcana = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.SOCIAL),
    arcana: z.enum(ARCANA),
    rank: RankSchema.optional(),
});

export const Branched = Arcana.omit({ answers: true }).safeExtend({
    type: auto(ACTIVITY_TYPES.BRANCHED),
    answer_branches: z.array( z.array(z.any()) ),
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

// prettier-ignore
const _activityUnion = z.union([
    Arcana, Branched, Compendium, Fusion, Stat, Job,

    // the default goes last
    Activity,
]);

// prettier-ignore
export const ActivityTypes = _activityUnion.refine(
    ({ location, sub_location }) => !sub_location || location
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
