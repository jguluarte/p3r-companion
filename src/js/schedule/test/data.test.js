import { describe, expect, test } from "vitest";

import { TIMELINE } from "@js/schedule/timeline.js";

describe("schedule.yaml", () => {
  test("loads its Schedules", () => {
    expect(TIMELINE.schedules).not.toHaveLength(0);
  });
});
