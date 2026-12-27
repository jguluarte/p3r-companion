import { z } from "zod";

export const DLC = z.strictObject({
    id: z.string(),
    name: z.string(),
    source: z.url(),
});
