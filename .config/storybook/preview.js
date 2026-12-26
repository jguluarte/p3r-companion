import "../../src/css/page.scss";
import "./preview.scss";

import { Game } from "@js/core/game.svelte.js";
import { init } from "../../src/hooks.client.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import CompletedFilterContext from "./CompletedFilterContext.svelte";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

init();

const data = {};

export default {
    async beforeAll() {
        data.arcana = await loadArcanaFromYAML();
        data.skills = await loadSkillsFromYAML();
        data.timeline = await loadTimelineFromYAML();
        data.personas = await loadPersonasFromYAML();

        data.game = new Game({
            personas: [...data.personas.values()],
            bondRankUps: data.timeline.bondRankUps,
            schedule: data.timeline.activities,
        });
    },

    decorators: [() => ({ Component: CompletedFilterContext })],

    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: { state: { page: { data } } },
    },
};
