import "../../src/css/page.scss";
import "./preview.scss";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";
import { loadDLCPacksFromYAML } from "../../src/js/dlc/pack.svelte.js";
import { loadArcanaFromYAML } from "../../src/js/arcana/arcana.svelte.js";
import { loadTimelineFromYAML } from "../../src/js/schedule/timeline.svelte.js";

init();

const data = { game: Game.new() };

export default {
    async beforeAll() {
        data.arcana = await loadArcanaFromYAML();
        data.timeline = await loadTimelineFromYAML();
        data.dlcPacks = await loadDLCPacksFromYAML();
    },

    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: { state: { page: { data } } },
    },
};
