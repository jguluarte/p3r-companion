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
    addons: ["@storybook/addon-links", "@storybook/addon-svelte-csf"],

    framework: {
        name: "@storybook/sveltekit",
        options: { builder: { viteConfigPath: ".config/vite.config.js" } },
    },

    viteFinal: (config) => ({
        ...config,
        root: path.resolve(import.meta.dirname, "../.."),
    }),

    core: { allowedHosts: [".local"], disableTelemetry: true },
};
