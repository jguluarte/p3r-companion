import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import scheduleYaml from "@data/schedule.yaml?raw";

import { Timeline } from "@js/schedule/timeline.js";

describe("schedule.yaml", () => {
    test("loads into a Timeline", () => {
        const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

        expect(timeline.schedules).not.toHaveLength(0);
    });
});
