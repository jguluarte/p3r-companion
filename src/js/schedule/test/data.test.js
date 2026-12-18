import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import scheduleYaml from "@data/schedule.yaml?raw";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";

describe("schedule.yaml", () => {
  test("loads into a Timeline, naming only the game's Personas", () => {
    const yaml = jsyaml.load(scheduleYaml);
    const timeline = Timeline.fromYAML(yaml, Game.load());

    expect(timeline.schedules).not.toHaveLength(0);
  });
});
