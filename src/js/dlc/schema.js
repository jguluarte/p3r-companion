import { z } from "zod";

export const DLCPack = z.strictObject({
    id: z.string(),
    name: z.string(),
    source: z.url(),
});
