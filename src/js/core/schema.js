import { z } from "zod";

import { now } from "@js/utils.js";

const EmptyArray = z.array(z.string()).default([]);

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
    last_modified: z.iso.datetime().default(now),
});
