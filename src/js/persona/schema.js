import { z } from "zod";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

const OneTo99 = z.int().min(1).max(99);

const InnateOrLevel = z.union([z.literal("innate"), OneTo99]);

const SkillNames = z.union([
    z.array(z.string()),
    z.string().transform((name) => [name]),
]);

export const Schema = z.object({
    name: z.string(),
    level: OneTo99,
    arcana: z.string(),

    fusion: z.enum(FUSION).default(FUSION.normal),
    dlc: z.string().transform(Boolean).default(false),

    stats: z.record(z.enum(STAT), OneTo99),
    defenses: z.partialRecord(z.enum(ELEMENT), z.enum(AFFINITY)),

    moveset: z.record(InnateOrLevel, SkillNames),
});
