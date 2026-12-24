import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";

export async function load() {
    const arcana = await loadArcanaFromYAML();
    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    return { game: await Game.load(), timeline, arcana };
}
