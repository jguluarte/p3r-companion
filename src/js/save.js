import { z } from "zod";

const KEY = "p3r-100-v1";

const idsJoinedByCommas = z.string().transform((ids) => ids.split(","));

const SaveSchema = z.object({
  done: z.union([z.array(z.string()), idsJoinedByCommas]),
});

export class Save {
  static read() {
    try {
      const json = JSON.parse(localStorage.getItem(KEY));

      return new Set(SaveSchema.parse(json).done);
    } catch {
      return undefined;
    }
  }

  static write(checkedOff) {
    const json = JSON.stringify({ done: [...checkedOff], t: Date.now() });

    localStorage.setItem(KEY, json);
  }
}
