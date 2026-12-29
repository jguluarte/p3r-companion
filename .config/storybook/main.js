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
