import { Game } from "@js/core/game.svelte.js";

export async function load() {
    return { game: await Game.load() };
}
