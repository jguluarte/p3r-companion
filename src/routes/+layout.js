import { Game } from "@js/game.svelte.js";

export function load() {
    return { game: Game.load(window.claude) };
}
