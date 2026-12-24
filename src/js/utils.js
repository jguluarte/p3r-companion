import { z } from "zod";

export const listify = (t) => z.union([
    t.transform((v) => [v]),
    z.array(t)
]);
