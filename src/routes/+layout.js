import { Game } from "@js/core/game.svelte.js";
import { MajorArcana } from "@js/arcana/arcana.svelte.js";

export async function load() {
    return { game: await Game.load(), majorArcana: MajorArcana.load() };
}
