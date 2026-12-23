import { Game } from "@js/core/game.svelte.js";

export function load() {
    return { game: Game.load() };
}
