import { z } from "zod";

// prettier-ignore
export const listify = (t) => z.union([
    t.transform((v) => [v]),
    z.array(t)
]);

export const now = () => new Date().toISOString();

export const slugify = (name) => name.replaceAll(" ", "-");
