import { z } from "zod";

export const Save = z.object({
    registered: z.array(z.string()).default([]),
});
