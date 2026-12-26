import "../../src/css/page.scss";
import "./preview.scss";

import { addons } from "storybook/preview-api";
import { navigate } from "@storybook/addon-links";
import {
    STORY_PREPARED,
    UPDATE_STORY_ARGS,
} from "storybook/internal/core-events";

import { storyFor } from "./routes.js";
import { Game } from "@js/core/game.svelte.js";
import { init } from "../../src/hooks.client.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import CompletedFilterContext from "./CompletedFilterContext.svelte";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

init();

const data = {};

// The preview's own URL carries the id of the story it shows
const isOpen = (storyId) =>
    new URLSearchParams(location.search).get("id") === storyId;

function openStory({ id, args }) {
    const channel = addons.getChannel();

    const showArgs = () =>
        channel.emit(UPDATE_STORY_ARGS, { storyId: id, updatedArgs: args });

    if (isOpen(id)) return showArgs();

    channel.once(STORY_PREPARED, showArgs);
    navigate({ storyId: id });
}

const opensItsStory = {
    asRegex: true,
    callback: (href) => openStory(storyFor(href)),
};

const opensItsSite = {
    asRegex: true,
    callback: (href) => top.location.assign(href),
};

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

        const chart = await loadArcanaChartFromYAML();
        const fusable = [...data.personas.values()].filter((p) => !p.isDLC);

        data.normalFusion = new NormalFusion(chart, fusable);
    },

    decorators: [() => ({ Component: CompletedFilterContext })],

    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: {
            state: { page: { data } },

            hrefs: { "^#/": opensItsStory, "^https?://": opensItsSite },
        },
    },
};
