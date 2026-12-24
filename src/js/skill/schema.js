import { z } from "zod";

import { SKILL_TYPE } from "@constants";

const Cost = z.string().regex(/^(\d+ SP|\d+% HP|Theurgy gauge)$/);

export const Schema = z
    .object({
        type: z.enum(SKILL_TYPE),
        cost: Cost.optional(),
        description: z.string().optional(),

        unsure: z.string().optional(),
    })
    .refine(({ type, cost }) => type === SKILL_TYPE.passive || cost, {
        error: "a skill that isn't passive needs its cost",
    });
