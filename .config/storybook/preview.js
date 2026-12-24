import "../../src/css/page.scss";
import "./preview.scss";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";

init();

export default {
    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: {
            state: { page: { data: { game: Game.new() } } },
        },
    },
};
