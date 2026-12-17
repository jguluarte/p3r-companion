import { describe, expect, test } from "vitest";

import { TIMELINE } from "@js/schedule/timeline.js";

describe("schedule.yaml", () => {
  test("loads its Schedules", () => {
    expect(TIMELINE.schedules).not.toHaveLength(0);
  });

  test("gives every Schedule its own id", () => {
    const ids = TIMELINE.schedules.map((schedule) => schedule.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
