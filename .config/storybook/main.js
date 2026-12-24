export default {
    stories: ["../../src/components/**/*.stories.svelte"],
    addons: ["@storybook/addon-svelte-csf"],

    framework: {
        name: "@storybook/sveltekit",
        options: { builder: { viteConfigPath: ".config/vite.config.js" } },
    },

    core: { allowedHosts: [".local"], disableTelemetry: true },
};
