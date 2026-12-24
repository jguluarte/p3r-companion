import { z } from "zod";

import { ARCANA } from "@constants";

export const Schema = z.strictObject({
    arcana: z.enum(ARCANA),
    character: z.string(),
    reward: z.strictObject({
        persona: z.string(),
        item: z.string().optional(),
    }),
});

export const EverySocialBond = z.array(Schema);
