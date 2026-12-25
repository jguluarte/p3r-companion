import { z } from "zod";

export const Arcana = z.strictObject({
    name: z.string(),
    character: z.string().optional(),
});
