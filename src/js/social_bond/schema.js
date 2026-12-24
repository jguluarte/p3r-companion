import { z } from "zod";

import { ARCANA } from "@constants";

export const SocialBond = z.strictObject({
    arcana: z.enum(ARCANA),
    character: z.string(),
});
