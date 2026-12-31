import "@css/page.scss";
import "./preview.scss";

import { page } from "$app/state";
import { addons } from "storybook/preview-api";
import { navigate } from "@storybook/addon-links";
import { link } from "@storybook/sveltekit/navigation.mock";
import {
    STORY_PREPARED,
    UPDATE_STORY_ARGS,
} from "storybook/internal/core-events";

import { storyFor } from "./routes.js";
import { Game } from "@js/core/game.svelte.js";
import { init } from "@hooks";
import { SaveFile } from "@js/core/storage.svelte.js";
import { copiesByName } from "@js/persona/copy.svelte.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import CompletedFilterContext from "./CompletedFilterContext.svelte";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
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

function follow(href) {
    if (href.startsWith("#/")) return openStory(storyFor(href));

    top.location.assign(href);
}

const followLinks = () => {
    link.mockImplementation(follow);
};

const setUpPage = ({ parameters }) => {
    Object.assign(page, parameters.page);
};

function startNewGame() {
    page.data.saveFile = new SaveFile();
    page.data.game = new Game({
        personas: [...data.personas.values()],
        arcana: [...data.arcana.values()],
        skills: [...data.skills.values()],
        bondRankUps: data.timeline.bondRankUps,
        schedule: data.timeline.activities,
        saveFile: page.data.saveFile,
    });

    page.data.copies = {
        registered: copiesByName(data.personas),
        carried: copiesByName(data.personas),
    };
}

// Storybook calls what this resolves to as its cleanup, and Chromium's
// scrollTo resolves to an object
const scrollToTop = () => {
    window.scrollTo(0, 0);
};

// The terminal shows a failure's message, but not which step it was in
async function runStep(label, play, context) {
    try {
        await play(context);
    } catch (failure) {
        failure.message = `${label}: ${failure.message}`;
        throw failure;
    }
}

export default {
    runStep,

    async beforeAll() {
        data.arcana = await loadArcanaFromYAML();
        data.skills = await loadSkillsFromYAML();
        data.timeline = await loadTimelineFromYAML();
        data.personas = await loadPersonasFromYAML();
    },

    beforeEach: [setUpPage, startNewGame, followLinks, scrollToTop],

    decorators: [() => ({ Component: CompletedFilterContext })],

    parameters: {
        layout: "fullscreen",

        options: {
            storySort: {
                order: [
                    "header",
                    "schedule",
                    [
                        "saveConflict",
                        "day",
                        "activity",
                        ["bond", "stat", "fusion", "personas"],
                        "tags",
                        ["arcana", "flags", "locations", "socialStats"],
                    ],
                    "socialBonds",
                    ["card"],
                    "personas",
                    [
                        "listView",
                        ["widths", "narrow", "list"],
                        "detail",
                        ["narrow", "elementalAffinities", "moveset", "fusions"],
                    ],
                    "skills",
                    ["detail"],
                    "settings",
                    ["ownedDLC"],
                ],
            },
        },

        page: { data },
    },
};
