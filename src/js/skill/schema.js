import { z } from "zod";

import { RESOURCE, SKILL_TYPE } from "@constants";

const inSP = (text) => ({
    text,
    resource: RESOURCE.sp,
    amount: parseInt(text),
});

const inHP = (text) => ({
    text,
    resource: RESOURCE.hp,
    amount: parseInt(text),
});

const inTheurgy = (text) => ({ text, resource: RESOURCE.theurgy });

// prettier-ignore
const Cost = z.union([
    z.string().regex(/^\d+ SP$/).transform(inSP),
    z.string().regex(/^\d+% HP$/).transform(inHP),
    z.literal("Theurgy gauge").transform(inTheurgy),
]);

// prettier-ignore
export const Skill = z.object({
    type: z.enum(SKILL_TYPE),
    cost: Cost.optional(),
    description: z.string().optional(),
}).refine(
    ({ type, cost }) => type === SKILL_TYPE.passive || cost,
    { error: "a skill that isn't passive needs its cost" },
);
