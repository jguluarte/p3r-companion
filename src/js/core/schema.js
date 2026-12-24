import { z } from "zod";

import { now } from "@js/utils.js";

// prettier-ignore
const EmptyArray = z.array( z.string() ).default( [] );

export const Save = z.object({
    persona: EmptyArray,
    log: EmptyArray,
    // prettier-ignore
    last_modified: z.iso.datetime().default( now ),
});
