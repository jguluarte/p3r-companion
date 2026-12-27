export default {
    stories: ["../../src/**/*.stories.svelte"],
    addons: ["@storybook/addon-links", "@storybook/addon-svelte-csf"],

    framework: {
        name: "@storybook/sveltekit",
        options: { builder: { viteConfigPath: ".config/vite.config.js" } },
    },

    core: { allowedHosts: [".local"], disableTelemetry: true },
};
