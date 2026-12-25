import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";

import { Timeline } from "@js/schedule/timeline.js";

export async function loadTimelineFromYAML() {
    return Timeline.fromYAML(jsyaml.load(scheduleYaml));
}
