import { z } from "zod";

import { Prerequisite } from "@js/core/schema.js";
import { RESOURCE, SKILL_TYPE } from "@constants";

const WORD_JOINER = "\u2060";

const parseSP = (text) => ({
    text,
    resource: RESOURCE.sp,
    amount: parseInt(text),
});

const parseHP = (text) => ({
    text,
    resource: RESOURCE.hp,
    amount: parseInt(text),
});

const parseTheurgy = (text) => ({ text, resource: RESOURCE.theurgy });

// a browser may start a new line after a range's dash
const keepRangesWhole = (text) =>
    text.replaceAll(/\d–(?=\d)/g, `$&${WORD_JOINER}`);

// prettier-ignore
const Cost = z.union([
    z.string().regex(/^\d+ SP$/).transform(parseSP),
    z.string().regex(/^\d+% HP$/).transform(parseHP),
    z.literal("Theurgy gauge").transform(parseTheurgy),
]);

// prettier-ignore
export const Skill = z.object({
    type: z.enum(SKILL_TYPE),
    cost: Cost.optional(),
    description: z.string().transform(keepRangesWhole).optional(),
    prerequisite: Prerequisite.default({}),
}).refine(
    ({ type, cost }) => type === SKILL_TYPE.passive || cost,
    { error: "a skill that isn't passive needs its cost" },
);
