import { z } from "zod";

export const Schema = z.strictObject({
    id: z.string(),
    name: z.string(),
    source: z.url(),
});
