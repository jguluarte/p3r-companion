import "../../src/css/page.scss";
import "./preview.scss";

import jsyaml from "js-yaml";
import scheduleYaml from "../../src/data/schedule.yaml?raw";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";
import { Timeline } from "../../src/js/schedule/timeline.js";
import { loadArcanaFromYAML } from "../../src/js/arcana/arcana.svelte.js";

init();

const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));
const data = { game: Game.new(), timeline };

export default {
    async beforeAll() {
        data.arcana = await loadArcanaFromYAML();
    },

    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: { state: { page: { data } } },
    },
};
