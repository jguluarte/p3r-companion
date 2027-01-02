import { z } from "zod";

import { listify, now } from "@js/utils.js";
import { ARCANA, MAX_RANK, MIN_LEVEL, MAX_LEVEL } from "@constants";

const EmptyArray = z.array(z.string()).default([]);

const PlayerLevel = z
    .int()
    .min(MIN_LEVEL)
    .max(MAX_LEVEL)
    .nullish()
    .transform((level) => level ?? MIN_LEVEL);

const BondRank = z.int().min(1).max(MAX_RANK.SOCIAL);

export const Prerequisite = z.strictObject({
    dlc: z.string().optional(),
    activity: listify(z.string()).optional(),
    bonds: z.partialRecord(z.enum(ARCANA), BondRank).optional(),
    personas: z.array(z.string()).optional(),
});

export const Save = z.object({
    persona: EmptyArray,
    log: EmptyArray,
    given_answers: EmptyArray,
    owned_dlc: EmptyArray,
    has_all_dlc: z.boolean().default(false),
    show_bond_rewards: z.boolean().default(false),
    show_completed: z.boolean().default(false),
    show_dlc_personas: z.boolean().default(false),
    show_all: z.boolean().default(false),
    show_all_personas: z.boolean().default(false),
    show_all_social: z.boolean().default(false),
    player_level: PlayerLevel,
    last_modified: z.iso.datetime().default(now),
});

export const LocalSave = Save.extend({
    last_cloud_save: Save.nullish(),
    sent_timestamp: z.iso.datetime().nullish(),
});
