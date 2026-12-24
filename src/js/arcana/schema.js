import { z } from "zod";

const SocialBond = z.strictObject({ character: z.string() });

export const Schema = z.strictObject({
    name: z.string(),
    social_bond: SocialBond.optional(),
});
