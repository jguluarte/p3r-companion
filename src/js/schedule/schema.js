import { z } from "zod";

import {
    JOB,
    FLAG,
    ARCANA,
    LOCATION,
    MAX_RANK,
    SOCIAL_STAT,
    TIME_OF_DAY,
    ACTIVITY_TYPES,
    LINKED_EPISODE,
} from "@constants";
import { listify } from "@js/utils.js";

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

function enumOf(...lists) {
    return z.enum(Object.assign({}, ...lists));
}

const auto = (v) => z.literal(v).default(v);
const StringList = listify(z.string());

const RankSchema = z.int().positive();
const EpisodeSchema = z.union([z.literal("ending"), z.int().positive()]);

// prettier-ignore
export const Activity = z.strictObject({
    id: z.string(),
    type: z.string(),
    text: z.string(),
    story: z.boolean().default(false),
    flags: z.array( z.enum(FLAG) ),
    location: z.enum(LOCATION),
    sub_location: z.string(),
    answers: z.array(z.any()),
    steps: z.array(z.string()),
    trophy: z.string(),
}).partial();

export const Stat = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.STAT),
    stat: listify(z.enum(SOCIAL_STAT)),
    rank: RankSchema.lte(MAX_RANK.STAT).optional(),
}).refine(({ stat, rank }) => !rank || stat?.length === 1);

export const Job = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.JOB),
    job: z.enum(JOB),
    text: z.string().default("Part-time job"),
});

export const Request = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.REQUEST),
    request: z.int().positive(),
});

export const LinkedEpisode = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.LINKED_EPISODE),
    character: z.enum(LINKED_EPISODE),
    episode: EpisodeSchema,
    text: auto("Linked Episode"),
});

export const Arcana = Activity.safeExtend({
    type: auto(ACTIVITY_TYPES.SOCIAL),
    arcana: z.enum(ARCANA),
    rank: RankSchema.lte(MAX_RANK.SOCIAL).optional(),
});

export const Branched = Arcana.omit({ answers: true }).safeExtend({
    type: auto(ACTIVITY_TYPES.BRANCHED),
    answer_branches: z.array(z.array(z.any())),
});

export const Compendium = z.strictObject({
    id: z.string().optional(),
    type: auto(ACTIVITY_TYPES.PERSONA),
    text: auto("Personas"),
    personas: StringList,
});

export const Fusion = z.strictObject({
    id: z.string().optional(),
    type: auto(ACTIVITY_TYPES.FUSION),
    text: auto("Personas to Fuse"),
    fusions: StringList,
});

const _activityUnion = z.union([
    Arcana,
    Branched,
    Compendium,
    Fusion,
    Stat,
    Job,
    Request,
    LinkedEpisode,

    // the default goes last
    Activity,
]);

export const ActivityTypes = _activityUnion
    .refine(({ location, sub_location }) => !sub_location || location)
    .refine(({ type, stat }) => type !== ACTIVITY_TYPES.STAT || stat, {
        error: "a stat line needs its stat",
    });

export const Day = z.strictObject({
    date: z.date().transform(localDay),
    ...Object.fromEntries(
        Object.keys(TIME_OF_DAY).map((t) => [
            t,
            z.array(ActivityTypes).optional(),
        ]),
    ),
});
