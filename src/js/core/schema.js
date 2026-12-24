import { z } from "zod";

export const Save = z.object({
    registered: z.array(z.string()).default([]),
    completed: z.array(z.string()).default([]),
    savedAt: z.iso.datetime().optional(),
});
