import { z } from "zod";

export const Arcana = z.object({
    name: z.string(),
});
