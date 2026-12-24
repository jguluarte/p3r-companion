import "../../src/css/page.scss";
import "./preview.scss";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";
import { MajorArcana } from "../../src/js/arcana/arcana.svelte.js";

init();

const data = { game: Game.new(), majorArcana: MajorArcana.load() };

export default {
    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: { state: { page: { data } } },
    },
};
