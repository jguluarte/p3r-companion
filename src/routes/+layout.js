import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { MajorArcana } from "@js/arcana/arcana.svelte.js";

export async function load() {
    const majorArcana = MajorArcana.load();
    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    return { game: await Game.load(), timeline, majorArcana };
}
