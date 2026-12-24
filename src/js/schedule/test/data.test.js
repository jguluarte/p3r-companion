import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import scheduleYaml from "@data/schedule.yaml?raw";

import { Timeline } from "@js/schedule/timeline.js";

describe("schedule.yaml", () => {
    test("loads into a Timeline", () => {
        const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

        expect(timeline.days).not.toHaveLength(0);
    });

    test("gives every activity an id of its own", () => {
        const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));
        const activities = timeline.days.flatMap((day) => day.activities);
        const ids = new Set(activities.map(({ id }) => id));

        expect(ids.size).toBe(activities.length);
    });
});
