import { z } from "zod";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

const OneTo99 = z.int().min(1).max(99);

const LearnedSkill = z
    .object({ skill: z.string(), level: OneTo99 })
    .transform(({ skill, level }) => ({ name: skill, level }));

export const Schema = z.object({
    name: z.string(),
    level: OneTo99,
    arcana: z.string(),

    fusion: z.enum(FUSION).default(FUSION.normal),
    dlc: z.string().transform(Boolean).default(false),

    stats: z.record(z.enum(STAT), OneTo99),
    defenses: z.partialRecord(z.enum(ELEMENT), z.enum(AFFINITY)),

    skills: z.array(LearnedSkill),
});
