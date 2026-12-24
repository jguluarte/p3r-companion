import "../../src/css/page.scss";
import "./preview.scss";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";
import { loadArcanaFromYAML } from "../../src/js/arcana/arcana.svelte.js";

init();

const data = { game: Game.new() };

export default {
    async beforeAll() {
        data.arcana = await loadArcanaFromYAML();
    },

    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: { state: { page: { data } } },
    },
};
