import { describe, expect, test } from "vitest";

import { ALL_SKILLS } from "@js/skill/skill.js";

describe("skills.yaml", () => {
  test("loads every skill", () => {
    expect(ALL_SKILLS).toHaveLength(340);
  });
});
