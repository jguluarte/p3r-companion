import { Game } from "@js/game.svelte.js";

export const gameContext = (game) => new Map([[Game, game]]);
