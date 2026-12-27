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
import { SaveFile } from "@js/core/storage.svelte.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import CompletedFilterContext from "./CompletedFilterContext.svelte";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

init();

const data = {};
const firstLoad = { afterNavigate: { type: "enter" } };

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
        data.saveFile = new SaveFile();

        data.game = new Game({
            personas: [...data.personas.values()],
            arcana: [...data.arcana.values()],
            bondRankUps: data.timeline.bondRankUps,
            schedule: data.timeline.activities,
            saveFile: data.saveFile,
        });
    },

    decorators: [() => ({ Component: CompletedFilterContext })],

    parameters: {
        layout: "fullscreen",

        options: {
            storySort: {
                order: [
                    "Header",
                    "schedule",
                    [
                        "saveConflict",
                        "day",
                        "activity",
                        ["bond", "stat", "fusion", "personas"],
                        "tags",
                        [
                            "arcana",
                            "flags",
                            "locations",
                            "socialStats",
                            "story",
                        ],
                        "text",
                    ],
                    "Social",
                    ["SocialPage", "SocialBond"],
                    "Personas",
                    [
                        "PersonasPage",
                        "PersonaList",
                        "PersonaListEntry",
                        "Tags",
                        "PersonaDetail",
                        "Stats",
                        "ElementalAffinities",
                        "Moveset",
                        "Fusions",
                    ],
                    "Skills",
                    ["SkillsPage", "SkillPage"],
                    "Settings",
                    ["Settings", "CitationsPage"],
                ],
            },
        },

        sveltekit_experimental: {
            state: { page: { data } },
            navigation: firstLoad,

            hrefs: { "^#/": opensItsStory, "^https?://": opensItsSite },
        },
    },
};
