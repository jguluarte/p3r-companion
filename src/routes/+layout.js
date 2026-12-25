import { Game } from "@js/core/game.svelte.js";
import { loadDLCPacksFromYAML } from "@js/dlc/pack.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";

export async function load() {
    return {
        game: await Game.load(),
        arcana: await loadArcanaFromYAML(),
        dlcPacks: await loadDLCPacksFromYAML(),
    };
}
