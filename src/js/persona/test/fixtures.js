import { Game } from "@js/core/game.svelte.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

export const game = new Game(Object.values(raw));

export const pixie = game.persona("Pixie");
export const nekomata = game.persona("Nekomata");
export const jackFrost = game.persona("Jack Frost");
export const blackFrost = game.persona("Black Frost");
export const arsene = game.persona("Arsene");
