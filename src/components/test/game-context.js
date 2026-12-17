import { Game } from "@js/game.svelte.js";
import { Hold } from "@js/schedule/hold.svelte.js";

export function gameContext(game) {
  return new Map([
    [Game, game],
    [Hold, new Hold(game)],
  ]);
}
