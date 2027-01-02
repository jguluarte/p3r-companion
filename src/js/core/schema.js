import { z } from "zod";

import { listify, now } from "@js/utils.js";
import { ARCANA, MAX_RANK, MIN_LEVEL, MAX_LEVEL } from "@constants";

const EmptyArray = z.array(z.string()).default([]);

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
    has_all_dlc: z.boolean().optional(),
    show_bond_rewards: z.boolean().optional(),
    show_completed: z.boolean().optional(),
    show_dlc_personas: z.boolean().optional(),
    show_all: z.boolean().optional(),
    show_all_personas: z.boolean().optional(),
    show_all_social: z.boolean().optional(),
    player_level: z.int().min(MIN_LEVEL).max(MAX_LEVEL).nullish(),
    last_modified: z.iso.datetime().default(now),
    refresh_timestamp: z.iso.datetime().nullish(),
});
