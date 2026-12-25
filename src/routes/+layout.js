import { Game } from "@js/core/game.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

export async function load() {
    const arcana = await loadArcanaFromYAML();
    const timeline = await loadTimelineFromYAML();

    return { game: await Game.load(), timeline, arcana };
}
