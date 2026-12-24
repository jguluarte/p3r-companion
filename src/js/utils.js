import { z } from "zod";

export const listify = (t) => z.union([
    t.transform((v) => [v]),
    z.array(t)
]);

export const now = () => new Date().toISOString();
