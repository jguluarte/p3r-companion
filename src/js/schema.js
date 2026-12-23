import { z } from "zod";

export const Save = z.object({
    registered: z.array(z.string()).default([]),
    checkedOff: z.array(z.string()).default([]),
    savedAt: z.int().default(0),
});

export const DeviceSave = Save.extend({
    agreedAt: z.int().default(0),
});
