import path from "path";

import { aliases } from "../vite.aliases.js";

const storiesIn = (alias) => {
    const folder = path.relative(import.meta.dirname, aliases[alias]);
    return `${folder}/**/*.stories.svelte`;
};

export default {
    stories: [
        storiesIn("@components"),
        storiesIn("@routes"),
        "./test/*.stories.svelte",
    ],
    storySorts: [
        {
            order: [
                "header",
                "schedule",
                [
                    "saveConflict",
                    "day",
                    "activity",
                    ["bond", "stat", "personas"],
                    "tags",
                    ["arcana", "flags", "locations", "socialStats"],
                ],
                "socialBonds",
                ["card"],
                "personas",
                [
                    "listView",
                    ["widths", "list"],
                    "detail",
                    ["elementalAffinities", "moveset", "fusions"],
                ],
                "skills",
                ["detail"],
                "settings",
                ["ownedDLC"],
            ],
        },
    ],
    addons: ["@storybook/addon-links"],

    framework: {
        name: "@storybook/sveltekit",
        options: { builder: { viteConfigPath: ".config/vite.test.config.js" } },
    },

    viteFinal: (config) => ({
        ...config,
        root: path.resolve(import.meta.dirname, "../.."),
    }),

    core: { allowedHosts: [".local"], disableTelemetry: true },
};
